/**
 * @file Execute Step 3 color schematic via single use_figma call
 * @module engine/step3/execute-color-schematic
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/schematic-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 2 — migrate from sequential bridge calls to single use_figma script
 */

import type { DesignVariableMap } from '../../../types/variables'
import type { ColorSchematicSpec } from './types'
import { makeCallUseFigma, type CallFigmaTool } from '../../figma/use-figma-runner'
import { buildTokenPathMap, scriptPreamble } from '../../figma/schematic-script-utils'

export interface Step3ColorExecutionResult {
  pageId: string
  frameId: string
  createdNodes: number
}

export async function executeColorSchematic(
  spec: ColorSchematicSpec,
  variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
): Promise<Step3ColorExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  const tokenNames = collectTokenNames(spec)
  const tokenPathMap = buildTokenPathMap(tokenNames)
  const hexLookup = buildHexLookup(spec, variables)

  const script = generateColorSchematicScript(spec, hexLookup, tokenPathMap)
  const result = await callUseFigma(script, 'Build color schematic page') as Step3ColorExecutionResult

  return result
}

// ---------------------------------------------------------------------------
// Token collection — gather all token names used in this schematic
// ---------------------------------------------------------------------------

function collectTokenNames(spec: ColorSchematicSpec): string[] {
  const tokens = new Set<string>(['color-light', 'color-dark', 'outline', 'neutral-500'])

  for (const section of spec.familySections) {
    for (const family of section.families) {
      for (const swatch of family.swatches) {
        tokens.add(swatch.token)
      }
    }
  }

  for (const gradient of spec.gradientSection.gradients) {
    tokens.add(gradient.fromToken)
    tokens.add(gradient.toToken)
  }

  for (const item of spec.borderSection.states) tokens.add(item.token)
  for (const item of spec.borderSection.semantic) tokens.add(item.token)

  return [...tokens]
}

// ---------------------------------------------------------------------------
// Hex lookup — pre-compute hex labels from variables for display
// ---------------------------------------------------------------------------

function buildHexLookup(
  spec: ColorSchematicSpec,
  variables: DesignVariableMap,
): Record<string, string> {
  const lookup: Record<string, string> = {}

  for (const section of spec.familySections) {
    for (const family of section.families) {
      for (const swatch of family.swatches) {
        const val = variables[swatch.token]?.$value
        lookup[swatch.token] = typeof val === 'string' ? val.toUpperCase() : '#000000'
      }
    }
  }

  for (const gradient of spec.gradientSection.gradients) {
    const fromVal = variables[gradient.fromToken]?.$value
    const toVal = variables[gradient.toToken]?.$value
    lookup[gradient.fromToken] = typeof fromVal === 'string' ? fromVal : '#000000'
    lookup[gradient.toToken] = typeof toVal === 'string' ? toVal : '#000000'
  }

  return lookup
}

// ---------------------------------------------------------------------------
// Script generator
// ---------------------------------------------------------------------------

function generateColorSchematicScript(
  spec: ColorSchematicSpec,
  hexLookup: Record<string, string>,
  tokenPathMap: Record<string, string>,
): string {
  return `
    ${scriptPreamble(tokenPathMap)}

    const spec = ${JSON.stringify(spec)};
    const hexLookup = ${JSON.stringify(hexLookup)};

    const PAGE_WIDTH = 1400;
    const CONTENT_WIDTH = 1240;
    const PAGE_PADDING = 80;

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

    // --- Helper: divider ---
    async function addDivider(parent) {
      const d = makeLine({ parent, name: 'Divider', length: CONTENT_WIDTH, strokeWeight: 1 });
      await bindStroke(d, 'outline');
    }

    await addDivider(root);

    // --- Family sections ---
    for (const section of spec.familySections) {
      const label = await makeText({ parent: root, name: section.title, text: section.title, style: 'Overline Medium' });
      await bindFill(label, 'color-dark');

      for (const family of section.families) {
        const row = makeFrame({
          parent: root, name: family.label + ' Row',
          width: CONTENT_WIDTH, height: 100,
          layoutMode: 'HORIZONTAL', itemSpacing: 12,
          fillH: true, noFill: true,
        });

        for (const swatch of family.swatches) {
          const swatchFrame = makeFrame({
            parent: row, name: swatch.label,
            width: 111, height: 100,
            layoutMode: 'VERTICAL', itemSpacing: 8,
            counterAxisAlignItems: 'CENTER',
            fillH: true, noFill: true,
          });

          const preview = makeRect({
            parent: swatchFrame, name: 'Color -- ' + swatch.token,
            width: 100, height: 100, cornerRadius: 999,
          });
          await bindFill(preview, swatch.token);

          const nameLabel = await makeText({ parent: swatchFrame, name: 'Name', text: swatch.label, style: 'Caption Regular' });
          const hexLabel = await makeText({ parent: swatchFrame, name: 'Hex', text: hexLookup[swatch.token] || '#000000', style: 'Caption Regular' });
          await bindFill(nameLabel, 'color-dark');
          await bindFill(hexLabel, 'color-dark');
        }
      }

      await addDivider(root);
    }

    // --- Gradient section ---
    const gradHeader = makeFrame({
      parent: root, name: 'Gradient Header',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 4,
      fillH: true, noFill: true,
    });
    const gradTitle = await makeText({ parent: gradHeader, name: 'Gradient Title', text: spec.gradientSection.title, style: 'H4 Headline' });
    const gradSub = await makeText({ parent: gradHeader, name: 'Gradient Subtitle', text: 'Linear', style: 'L1 Medium' });
    const gradDesc = await makeText({ parent: gradHeader, name: 'Gradient Description', text: 'Linear gradients at 45 degrees combining the primary color with each semantic palette color.', style: 'B3 Regular' });
    await bindFill(gradTitle, 'color-dark');
    await bindFill(gradSub, 'color-dark');
    await bindFill(gradDesc, 'neutral-500');

    const gradRow = makeFrame({
      parent: root, name: 'Gradient Row',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'HORIZONTAL', itemSpacing: 24,
      fillH: true, noFill: true,
    });

    const cos45 = Math.cos(Math.PI / 4);
    const sin45 = Math.sin(Math.PI / 4);

    for (const gradient of spec.gradientSection.gradients) {
      const card = makeFrame({
        parent: gradRow, name: gradient.label,
        width: 183, height: 100,
        layoutMode: 'VERTICAL', itemSpacing: 8,
        fillH: true, noFill: true,
      });

      const rect = makeRect({
        parent: card, name: 'Gradient -- ' + gradient.label,
        width: 180, height: 120, cornerRadius: 12,
      });

      // Set gradient fill
      const fromColor = parseColor(hexLookup[gradient.fromToken] || '#000000');
      const toColor = parseColor(hexLookup[gradient.toToken] || '#000000');
      rect.fills = [{
        type: 'GRADIENT_LINEAR',
        gradientTransform: [[cos45, sin45, 0], [-sin45, cos45, 0]],
        gradientStops: [
          { position: 0, color: { ...fromColor, a: 1 } },
          { position: 1, color: { ...toColor, a: 1 } },
        ],
      }];
      await bindGradientStop(rect, 0, gradient.fromToken);
      await bindGradientStop(rect, 1, gradient.toToken);

      const gLabel = await makeText({ parent: card, name: 'Label', text: gradient.label, style: 'Caption Regular' });
      await bindFill(gLabel, 'color-dark');
    }

    await addDivider(root);

    // --- Border section ---
    const borderHeader = makeFrame({
      parent: root, name: 'Border Header',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 4,
      fillH: true, noFill: true,
    });
    const borderTitle = await makeText({ parent: borderHeader, name: 'Border Title', text: spec.borderSection.title, style: 'H4 Headline' });
    const borderDesc = await makeText({ parent: borderHeader, name: 'Border Description', text: 'Outline styles used for containers, cards, dividers and interactive element boundaries.', style: 'B3 Regular' });
    await bindFill(borderTitle, 'color-dark');
    await bindFill(borderDesc, 'neutral-500');

    async function addBorderRow(parent, rowName, items) {
      const row = makeFrame({
        parent, name: rowName,
        width: CONTENT_WIDTH, height: 100,
        layoutMode: 'HORIZONTAL', itemSpacing: 24,
        fillH: true, noFill: true,
      });

      for (const item of items) {
        const card = makeFrame({
          parent: row, name: 'Border -- ' + item.label,
          width: items.length === 5 ? 224 : 287, height: 100,
          layoutMode: 'VERTICAL', itemSpacing: 8,
          counterAxisAlignItems: 'CENTER',
          fillH: true, noFill: true,
        });

        const box = makeRect({
          parent: card, name: 'Box -- ' + item.label,
          width: 180, height: 80, cornerRadius: 8,
        });
        box.fills = [];
        box.strokes = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
        box.strokeWeight = item.strokeWeight;
        await bindStroke(box, item.token);

        const bLabel = await makeText({ parent: card, name: 'Label', text: item.label, style: 'Caption Regular' });
        await bindFill(bLabel, 'color-dark');
      }
    }

    await addBorderRow(root, 'Border States Row', spec.borderSection.states);
    await addBorderRow(root, 'Border Semantic Row', spec.borderSection.semantic);

    return json.safe({ pageId: page.id, frameId: root.id, createdNodes: _n });
  `
}
