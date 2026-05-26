/**
 * @file Execute Step 3 elevation schematic via single use_figma call
 * @module engine/step3/execute-elevation-schematic
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/schematic-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 2 -- migrate from sequential bridge calls to single use_figma script
 */

import type { DesignVariableMap } from '../../../types/variables'
import type { ElevationSchematicSpec } from './types'
import { makeCallUseFigma, type CallFigmaTool } from '../../figma/use-figma-runner'
import { buildTokenPathMap, scriptPreamble } from '../../figma/schematic-script-utils'

export interface Step3ElevationExecutionResult {
  pageId: string
  frameId: string
  createdNodes: number
}

export async function executeElevationSchematic(
  spec: ElevationSchematicSpec,
  _variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
): Promise<Step3ElevationExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  const tokenNames = collectTokenNames(spec)
  const tokenPathMap = buildTokenPathMap(tokenNames)

  const script = generateElevationSchematicScript(spec, tokenPathMap)
  const result = await callUseFigma(script, 'Build elevation schematic page') as Step3ElevationExecutionResult

  return result
}

// ---------------------------------------------------------------------------
// Token collection -- gather all token names used in this schematic
// ---------------------------------------------------------------------------

function collectTokenNames(spec: ElevationSchematicSpec): string[] {
  const tokens = new Set<string>(['color-light', 'color-dark', 'outline'])

  for (const row of spec.rows) {
    for (const card of row.cards) {
      tokens.add(`${card.token}-offset-x`)
      tokens.add(`${card.token}-offset-y`)
      tokens.add(`${card.token}-blur`)
      tokens.add(`${card.token}-spread`)
      tokens.add(`${card.token}-color`)
    }
  }

  return [...tokens]
}

// ---------------------------------------------------------------------------
// Script generator
// ---------------------------------------------------------------------------

function generateElevationSchematicScript(
  spec: ElevationSchematicSpec,
  tokenPathMap: Record<string, string>,
): string {
  return `
    ${scriptPreamble(tokenPathMap)}

    const spec = ${JSON.stringify(spec)};

    const PAGE_WIDTH = 1400;
    const CONTENT_WIDTH = 1240;
    const PAGE_PADDING = 80;
    const CARD_WIDTH = 556;
    const PREVIEW_WIDTH = 200;
    const PREVIEW_HEIGHT = 200;
    const INFO_WIDTH = 268;

    // --- Create page ---
    const page = figma.createPage();
    page.name = spec.pageName;
    figma.currentPage = page;
    _n++;

    // --- Root frame ---
    const root = makeFrame({
      parent: page,
      name: spec.frameName,
      width: PAGE_WIDTH, height: 100,
      layoutMode: 'VERTICAL',
      itemSpacing: 64,
      paddingTop: PAGE_PADDING, paddingRight: PAGE_PADDING,
      paddingBottom: PAGE_PADDING, paddingLeft: PAGE_PADDING,
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN',
    });
    root.x = spec.position.x;
    root.y = spec.position.y;
    await bindFill(root, 'color-light');

    // --- Header ---
    const header = makeFrame({
      parent: root, name: 'Header',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 16,
      fillH: true, noFill: true,
    });
    const secNum = await makeText({ parent: header, name: 'Section Number', text: spec.header.sectionNumber, style: 'Caption Regular' });
    const title = await makeText({ parent: header, name: 'Title', text: spec.header.title, style: 'H1 Headline' });
    const desc = await makeText({ parent: header, name: 'Description', text: spec.header.description, style: 'B2 Regular', fillH: true });
    await bindFill(secNum, 'color-dark');
    await bindFill(title, 'color-dark');
    await bindFill(desc, 'color-dark');

    // --- Divider ---
    const divider = makeLine({ parent: root, name: 'Divider', length: CONTENT_WIDTH, strokeWeight: 1 });
    await bindStroke(divider, 'outline');

    // --- Shadow grid ---
    const grid = makeFrame({
      parent: root, name: 'Shadow Grid',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 32,
      paddingTop: 48, paddingRight: 48,
      paddingBottom: 48, paddingLeft: 48,
      fillH: true, noFill: true,
    });

    function toCardTitle(value) {
      return value.replace(/\\b\\w/g, function(ch) { return ch.toUpperCase(); });
    }

    for (let ri = 0; ri < spec.rows.length; ri++) {
      const row = spec.rows[ri];
      const rowFrame = makeFrame({
        parent: grid, name: 'Row ' + (ri + 1),
        width: 1144, height: 100,
        layoutMode: 'HORIZONTAL', itemSpacing: 32,
        fillH: true, noFill: true,
      });

      for (const card of row.cards) {
        const cardTitle = toCardTitle(card.label);
        const cardFrame = makeFrame({
          parent: rowFrame, name: 'Card -- ' + cardTitle,
          width: CARD_WIDTH, height: 100,
          layoutMode: 'HORIZONTAL', itemSpacing: 24,
          paddingTop: 32, paddingRight: 32,
          paddingBottom: 32, paddingLeft: 32,
          fillH: true, noFill: true,
          counterAxisAlignItems: 'CENTER',
        });

        // --- Preview rectangle with shadow ---
        const preview = makeRect({
          parent: cardFrame, name: 'Preview -- ' + cardTitle,
          width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT, cornerRadius: 12,
        });
        await bindFill(preview, 'color-light');

        if (card.token === 'elevation-0') {
          preview.strokes = [{ type: 'SOLID', color: { r: 0.89, g: 0.87, b: 0.87 } }];
          preview.strokeWeight = 1;
          await bindStroke(preview, 'outline');
        }

        // Apply shadow effect
        const shadow = card.shadow;
        const isZero = shadow.blur === 0 && shadow.offsetX === 0 && shadow.offsetY === 0 && shadow.spread === 0;
        preview.effects = [{
          type: 'DROP_SHADOW',
          visible: true,
          blendMode: 'NORMAL',
          color: isZero ? { r: 0, g: 0, b: 0, a: 0 } : { r: 0, g: 0, b: 0, a: 0.15 },
          offset: { x: 0, y: isZero ? 0 : 4 },
          radius: isZero ? 0 : 8,
          spread: 0,
        }];

        // Bind effect sub-properties to elevation tokens
        await bindEffectProp(preview, 0, 'offsetX', card.token + '-offset-x');
        await bindEffectProp(preview, 0, 'offsetY', card.token + '-offset-y');
        await bindEffectProp(preview, 0, 'radius', card.token + '-blur');
        await bindEffectProp(preview, 0, 'spread', card.token + '-spread');
        await bindEffectProp(preview, 0, 'color', card.token + '-color');

        // --- Info block ---
        const info = makeFrame({
          parent: cardFrame, name: 'Info',
          width: INFO_WIDTH, height: 100,
          layoutMode: 'VERTICAL', itemSpacing: 4,
          paddingTop: 10, paddingRight: 10,
          paddingBottom: 10, paddingLeft: 10,
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'MIN',
          noFill: true,
        });

        const labelText = card.token + ' -- ' + card.label;
        const labelNode = await makeText({ parent: info, name: 'Label', text: labelText, style: 'B1 Regular' });
        const cssNode = await makeText({ parent: info, name: 'CSS Value', text: card.cssValue, style: 'Caption Regular' });
        await bindFill(labelNode, 'color-dark');
        await bindFill(cssNode, 'color-dark');
      }
    }

    return json.safe({ pageId: page.id, frameId: root.id, createdNodes: _n });
  `
}
