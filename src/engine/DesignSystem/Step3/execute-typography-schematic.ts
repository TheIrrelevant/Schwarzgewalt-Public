/**
 * @file Execute Step 3 typography schematic via single use_figma call
 * @module engine/step3/execute-typography-schematic
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/schematic-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 2 -- migrate from sequential bridge calls to single use_figma script
 */

import type { DesignVariableMap } from '../../../types/variables'
import type { TypographySchematicSpec } from './types'
import { makeCallUseFigma, type CallFigmaTool } from '../../figma/use-figma-runner'
import { buildTokenPathMap, scriptPreamble } from '../../figma/schematic-script-utils'

export interface Step3TypographyExecutionResult {
  pageId: string
  frameId: string
  createdNodes: number
}

export async function executeTypographySchematic(
  spec: TypographySchematicSpec,
  _variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
): Promise<Step3TypographyExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  const tokenNames = collectTokenNames(spec)
  const tokenPathMap = buildTokenPathMap(tokenNames)

  const script = generateTypographySchematicScript(spec, tokenPathMap)
  const result = await callUseFigma(script, 'Build typography schematic page') as Step3TypographyExecutionResult

  return result
}

// ---------------------------------------------------------------------------
// Token collection -- gather all token names used in this schematic
// ---------------------------------------------------------------------------

function collectTokenNames(_spec: TypographySchematicSpec): string[] {
  const tokens = new Set<string>([
    'color-light',
    'color-dark',
    'outline',
  ])

  return [...tokens]
}

// ---------------------------------------------------------------------------
// Script generator
// ---------------------------------------------------------------------------

function generateTypographySchematicScript(
  spec: TypographySchematicSpec,
  tokenPathMap: Record<string, string>,
): string {
  return `
    ${scriptPreamble(tokenPathMap)}

    const spec = ${JSON.stringify(spec)};

    const PAGE_WIDTH = 1400;
    const CONTENT_WIDTH = 1240;
    const PAGE_PADDING = 80;
    const INNER_WIDTH = 1220;
    const EXAMPLE_WIDTH = 1176;
    const BADGE_WIDTH = 100;
    const HIERARCHY_COLUMN_WIDTH = 420;
    const META_COLUMN_WIDTH = 200;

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
    async function addDivider(parent, length) {
      const d = makeLine({ parent, name: 'Divider', length: length || CONTENT_WIDTH, strokeWeight: 1 });
      await bindStroke(d, 'outline');
    }

    await addDivider(root);

    // --- Scale section ---
    const scaleFrame = makeFrame({
      parent: root, name: spec.scaleSection.title,
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 0,
      paddingTop: 10, paddingRight: 10,
      paddingBottom: 10, paddingLeft: 10,
      fillH: true, noFill: true,
    });

    // Scale table header
    const tableHeader = makeFrame({
      parent: scaleFrame, name: 'Table Header',
      width: INNER_WIDTH, height: 100,
      layoutMode: 'HORIZONTAL', itemSpacing: 0,
      paddingTop: 12, paddingBottom: 12,
      fillH: true, noFill: true,
    });

    for (const colTitle of spec.scaleSection.columns) {
      const cellWidth = colTitle === 'HIERARCHY' ? HIERARCHY_COLUMN_WIDTH : META_COLUMN_WIDTH;
      const cell = makeFrame({
        parent: tableHeader, name: colTitle,
        width: cellWidth,
        height: 100,
        layoutMode: 'HORIZONTAL', itemSpacing: 0,
        paddingLeft: 8,
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: 'CENTER',
        noFill: true,
      });
      cell.layoutSizingHorizontal = 'FIXED';
      cell.resize(cellWidth, cell.height);
      const label = await makeText({ parent: cell, name: colTitle, text: colTitle, style: 'Caption Regular' });
      await bindFill(label, 'color-dark');
    }

    await addDivider(scaleFrame, INNER_WIDTH);

    // Scale rows
    for (const row of spec.scaleSection.rows) {
      const rowFrame = makeFrame({
        parent: scaleFrame, name: 'Row -- ' + row.label,
        width: INNER_WIDTH, height: 100,
        layoutMode: 'HORIZONTAL', itemSpacing: 0,
        paddingTop: 16, paddingBottom: 16,
        fillH: true, noFill: true,
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: 'CENTER',
      });

      // Hierarchy cell
      const hierarchyCell = makeFrame({
        parent: rowFrame, name: 'Hierarchy',
        width: HIERARCHY_COLUMN_WIDTH, height: 100,
        layoutMode: 'HORIZONTAL',
        paddingLeft: 8,
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: 'CENTER',
        noFill: true,
      });
      hierarchyCell.layoutSizingHorizontal = 'FIXED';
      hierarchyCell.resize(HIERARCHY_COLUMN_WIDTH, hierarchyCell.height);

      const preview = await makeText({ parent: hierarchyCell, name: row.label, text: row.previewText, style: row.styleName });
      await bindFill(preview, 'color-dark');

      // Meta columns
      for (const column of row.columns) {
        const metaCell = makeFrame({
          parent: rowFrame, name: column.label,
          width: META_COLUMN_WIDTH, height: 100,
          layoutMode: 'HORIZONTAL',
          paddingLeft: 8,
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          noFill: true,
        });
        metaCell.layoutSizingHorizontal = 'FIXED';
        metaCell.resize(META_COLUMN_WIDTH, metaCell.height);

        const val = await makeText({ parent: metaCell, name: column.label + ' Value', text: column.value, style: 'Caption Regular' });
        await bindFill(val, 'color-dark');
      }

      await addDivider(scaleFrame, INNER_WIDTH);
    }

    // --- Examples section ---
    const examplesFrame = makeFrame({
      parent: root, name: 'Example of Use',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 24,
      paddingTop: 32, paddingRight: 32,
      paddingBottom: 32, paddingLeft: 32,
      fillH: true, noFill: true,
    });

    const exTitle = await makeText({ parent: examplesFrame, name: spec.examplesSection.title, text: spec.examplesSection.title, style: 'Overline Medium' });
    await bindFill(exTitle, 'color-dark');

    // --- Helper: guide line + badge ---
    async function addGuideLineAndBadge(parent, label, guideLineWidth) {
      const line = makeLine({ parent, name: 'Guide Line', length: guideLineWidth || 528, strokeWeight: 1 });
      line.layoutSizingHorizontal = 'FILL';
      await bindStroke(line, 'outline');

      const badge = makeFrame({
        parent, name: 'Label -- ' + label,
        width: BADGE_WIDTH, height: 26,
        layoutMode: 'HORIZONTAL', itemSpacing: 0,
        paddingTop: 4, paddingRight: 8,
        paddingBottom: 4, paddingLeft: 8,
        primaryAxisAlignItems: 'CENTER',
        counterAxisAlignItems: 'CENTER',
      });
      await bindFill(badge, 'color-dark');

      const badgeLabel = await makeText({ parent: badge, name: label, text: label, style: 'Caption Regular' });
      await bindFill(badgeLabel, 'color-light');
    }

    for (const example of spec.examplesSection.examples) {
      const exRow = makeFrame({
        parent: examplesFrame, name: 'Example -- ' + example.label,
        width: EXAMPLE_WIDTH, height: 100,
        layoutMode: 'HORIZONTAL', itemSpacing: 0,
        fillH: true, noFill: true,
        counterAxisAlignItems: 'CENTER',
      });

      if (example.styleName === 'Button Medium') {
        // Button example
        const button = makeFrame({
          parent: exRow, name: 'CTA -- Button',
          width: 140, height: 36,
          layoutMode: 'HORIZONTAL', itemSpacing: 8,
          paddingTop: 12, paddingRight: 20,
          paddingBottom: 12, paddingLeft: 20,
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
        });
        button.layoutSizingHorizontal = 'FIXED';
        button.layoutSizingVertical = 'FIXED';
        await bindFill(button, 'color-dark');
        button.strokes = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
        button.strokeWeight = 1;
        await bindStroke(button, 'color-dark');
        button.cornerRadius = 999;

        const btnLabel = await makeText({ parent: button, name: 'Button Label', text: example.sampleText, style: example.styleName });
        await bindFill(btnLabel, 'color-light');

        await addGuideLineAndBadge(exRow, example.label, 916);
      } else {
        // Standard text example
        const textContainer = makeFrame({
          parent: exRow, name: 'Text Container',
          width: 528, height: 100,
          layoutMode: 'VERTICAL', itemSpacing: 0,
          paddingTop: 10, paddingRight: 10,
          paddingBottom: 10, paddingLeft: 10,
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
          noFill: true,
        });
        textContainer.layoutSizingHorizontal = 'FILL';

        const sample = await makeText({ parent: textContainer, name: example.label, text: example.sampleText, style: example.styleName, fillH: true });
        await bindFill(sample, 'color-dark');

        await addGuideLineAndBadge(exRow, example.label, 528);
      }
    }

    return json.safe({ pageId: page.id, frameId: root.id, createdNodes: _n });
  `
}
