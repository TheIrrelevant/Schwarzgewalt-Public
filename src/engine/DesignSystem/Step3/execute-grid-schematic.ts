/**
 * @file Execute Step 3 grid schematic via single use_figma call
 * @module engine/step3/execute-grid-schematic
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/schematic-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 2 -- migrate from sequential bridge calls to single use_figma script
 */

import type { DesignVariableMap } from '../../../types/variables'
import type { GridSchematicSpec } from './types'
import { makeCallUseFigma, type CallFigmaTool } from '../../figma/use-figma-runner'
import { buildTokenPathMap, scriptPreamble } from '../../figma/schematic-script-utils'

export interface Step3GridExecutionResult {
  pageId: string
  frameId: string
  createdNodes: number
}

const REQUIRED_TOKENS = ['color-light', 'color-dark', 'neutral-700', 'outline'] as const

export async function executeGridSchematic(
  spec: GridSchematicSpec,
  _variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
): Promise<Step3GridExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  const tokenPathMap = buildTokenPathMap(REQUIRED_TOKENS)
  const script = generateGridSchematicScript(spec, tokenPathMap)
  const result = await callUseFigma(script, 'Build grid schematic page') as Step3GridExecutionResult

  return result
}

// ---------------------------------------------------------------------------
// Script generator
// ---------------------------------------------------------------------------

function generateGridSchematicScript(
  spec: GridSchematicSpec,
  tokenPathMap: Record<string, string>,
): string {
  return `
    ${scriptPreamble(tokenPathMap)}

    const spec = ${JSON.stringify(spec)};

    const PAGE_WIDTH = 1420;
    const CONTENT_WIDTH = 1240;
    const PAGE_PADDING = 80;
    const SECTION_WIDTH = 1240;
    const BREAKPOINT_BADGE_WIDTH = 88;
    const BREAKPOINT_BADGE_HEIGHT = 32;
    const TABLE_WIDTH = 1240;
    const TABLE_COLUMN_WIDTHS = [288, 192, 456, 184];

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
    ${buildHeaderBlock()}

    // --- Divider helper ---
    ${buildDividerHelper()}

    await addDivider(root);

    // --- Column Grid Section ---
    ${buildColumnGridSectionBlock()}

    await addDivider(root);

    // --- Breakpoint Bar ---
    ${buildBreakpointBarBlock()}

    await addDivider(root);

    // --- Breakpoint Table ---
    ${buildBreakpointTableBlock()}

    return json.safe({ pageId: page.id, frameId: root.id, createdNodes: _n });
  `
}

// ---------------------------------------------------------------------------
// Block builders -- each returns a JS code fragment
// ---------------------------------------------------------------------------

function buildHeaderBlock(): string {
  return `
    const header = makeFrame({
      parent: root, name: 'Header',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 16,
      paddingTop: 10, paddingRight: 10, paddingBottom: 10, paddingLeft: 10,
      fillH: true, noFill: true,
    });
    const secNum = await makeText({ parent: header, name: 'Section Number', text: spec.header.sectionNumber, style: 'B5 Regular' });
    const title = await makeText({ parent: header, name: 'Title', text: spec.header.title, style: 'H1 Headline' });
    const desc = await makeText({ parent: header, name: 'Description', text: spec.header.description, style: 'B2 Regular', fillH: true });
    await bindFill(secNum, 'color-dark');
    await bindFill(title, 'color-dark');
    await bindFill(desc, 'color-dark');
  `
}

function buildDividerHelper(): string {
  return `
    async function addDivider(parent) {
      const d = makeLine({ parent, name: 'Divider', length: CONTENT_WIDTH, strokeWeight: 1 });
      await bindStroke(d, 'outline');
    }
  `
}

function buildColumnGridSectionBlock(): string {
  return `
    const gridSection = makeFrame({
      parent: root, name: 'Grid System',
      width: SECTION_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 24,
      fillH: true, noFill: true,
    });
    const gridTitle = await makeText({ parent: gridSection, name: 'Breakpoint Bar Title', text: spec.columnGrid.title, style: 'H4 Headline' });
    await bindFill(gridTitle, 'color-dark');

    const layouts = makeFrame({
      parent: gridSection, name: 'Layouts',
      width: SECTION_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 24,
      noFill: true,
    });

    // --- Grid preview helper ---
    function buildGridPreview(parent, config) {
      const frame = makeFrame({
        parent, name: config.frameName,
        width: config.frameWidth, height: config.frameHeight,
        noFill: true,
      });
      frame.layoutMode = 'NONE';
      frame.layoutSizingHorizontal = 'FIXED';
      frame.layoutSizingVertical = 'FIXED';
      frame.strokes = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
      frame.strokeWeight = 1;

      for (let i = 0; i < config.columns; i++) {
        const x = config.leftMargin + (i * (config.columnWidth + config.gutter));
        const col = makeRect({
          parent: frame, name: config.name + ' Col ' + (i + 1),
          width: config.columnWidth, height: config.frameHeight,
        });
        col.x = x;
        col.y = 0;
      }
      return frame;
    }

    // --- Async binding for grid previews ---
    async function bindGridPreview(frame, config) {
      await bindStroke(frame, 'neutral-700');
      for (let i = 0; i < frame.children.length; i++) {
        await bindFill(frame.children[i], 'neutral-700');
      }
    }

    // Desktop preview
    const desktopPreview = buildGridPreview(layouts, spec.columnGrid.desktop);
    await bindGridPreview(desktopPreview, spec.columnGrid.desktop);

    const desktopDesc = await makeText({ parent: layouts, name: 'Description', text: spec.columnGrid.desktop.description, style: 'B2 Regular' });
    await bindFill(desktopDesc, 'color-dark');

    // Tablet + Mobile row
    const lowerRow = makeFrame({
      parent: layouts, name: 'Mobile and Tablet',
      width: SECTION_WIDTH, height: spec.columnGrid.tablet.frameHeight,
      primaryAxisAlignItems: 'SPACE_BETWEEN',
      counterAxisAlignItems: 'MIN',
      noFill: true,
    });
    lowerRow.layoutMode = 'HORIZONTAL';
    lowerRow.itemSpacing = 0;
    lowerRow.layoutSizingHorizontal = 'FILL';
    lowerRow.layoutSizingVertical = 'FIXED';

    const tabletPreview = buildGridPreview(lowerRow, spec.columnGrid.tablet);
    await bindGridPreview(tabletPreview, spec.columnGrid.tablet);

    const mobilePreview = buildGridPreview(lowerRow, spec.columnGrid.mobile);
    await bindGridPreview(mobilePreview, spec.columnGrid.mobile);

    // Description row for tablet + mobile
    const descRow = makeFrame({
      parent: gridSection, name: 'Description Text Frame',
      width: SECTION_WIDTH, height: 100,
      primaryAxisAlignItems: 'SPACE_BETWEEN',
      counterAxisAlignItems: 'MIN',
      noFill: true,
    });
    descRow.layoutMode = 'HORIZONTAL';
    descRow.itemSpacing = 0;
    descRow.layoutSizingHorizontal = 'FILL';

    const tabletDesc = await makeText({ parent: descRow, name: spec.columnGrid.tablet.description, text: spec.columnGrid.tablet.description, style: 'B2 Regular' });
    const mobileDesc = await makeText({ parent: descRow, name: spec.columnGrid.mobile.description, text: spec.columnGrid.mobile.description, style: 'B2 Regular' });
    await bindFill(tabletDesc, 'color-dark');
    await bindFill(mobileDesc, 'color-dark');
  `
}

function buildBreakpointBarBlock(): string {
  return `
    const bpBarSection = makeFrame({
      parent: root, name: 'Breakpoint Bar Section',
      width: SECTION_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 24,
      paddingTop: 10, paddingRight: 10, paddingBottom: 10, paddingLeft: 10,
      fillH: true, noFill: true,
    });
    const bpBarTitle = await makeText({ parent: bpBarSection, name: 'Breakpoint Bar Title', text: spec.breakpointBar.title, style: 'H4 Headline' });
    await bindFill(bpBarTitle, 'color-dark');

    const bar = makeFrame({
      parent: bpBarSection, name: 'Breakpoint Bar',
      width: CONTENT_WIDTH, height: 94,
      paddingTop: 10, paddingRight: 0, paddingBottom: 10, paddingLeft: 0,
      primaryAxisAlignItems: 'SPACE_BETWEEN',
      counterAxisAlignItems: 'MIN',
      noFill: true,
    });
    bar.layoutMode = 'HORIZONTAL';
    bar.itemSpacing = 0;
    bar.layoutSizingHorizontal = 'FIXED';
    bar.layoutSizingVertical = 'FIXED';

    for (const item of spec.breakpointBar.items) {
      const itemFrame = makeFrame({
        parent: bar, name: item.id,
        width: 200, height: 74,
        layoutMode: 'VERTICAL', itemSpacing: 8,
        paddingTop: 10, paddingRight: 0, paddingBottom: 10, paddingLeft: 0,
        counterAxisAlignItems: 'CENTER',
        noFill: true,
      });
      itemFrame.layoutSizingHorizontal = 'FIXED';
      itemFrame.layoutSizingVertical = 'FIXED';

      const badge = makeFrame({
        parent: itemFrame, name: item.id + ' Badge',
        width: BREAKPOINT_BADGE_WIDTH, height: BREAKPOINT_BADGE_HEIGHT,
        primaryAxisAlignItems: 'CENTER',
        counterAxisAlignItems: 'CENTER',
      });
      badge.layoutMode = 'HORIZONTAL';
      badge.itemSpacing = 0;
      badge.layoutSizingHorizontal = 'FIXED';
      badge.layoutSizingVertical = 'FIXED';
      await bindFill(badge, 'color-dark');

      const pxLabel = await makeText({ parent: badge, name: item.id + ' PX', text: item.label, style: 'Overline Medium' });
      const deviceLabel = await makeText({ parent: itemFrame, name: item.id + ' Device', text: item.device, style: 'B5 Regular' });
      await bindFill(pxLabel, 'color-light');
      await bindFill(deviceLabel, 'color-dark');
    }
  `
}

function buildBreakpointTableBlock(): string {
  return `
    const tableSection = makeFrame({
      parent: root, name: 'Breakpoint Table Section',
      width: SECTION_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 24,
      paddingTop: 10, paddingRight: 10, paddingBottom: 10, paddingLeft: 10,
      fillH: true, noFill: true,
    });
    const tableTitle = await makeText({ parent: tableSection, name: 'Breakpoint Table Title', text: spec.breakpointTable.title, style: 'H4 Headline' });
    await bindFill(tableTitle, 'color-dark');

    const table = makeFrame({
      parent: tableSection, name: 'Breakpoint Table',
      width: TABLE_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 0,
      noFill: true,
    });
    table.layoutSizingHorizontal = 'FIXED';

    // --- Table row helper ---
    async function addTableRow(parent, cells, isHeader) {
      const rowName = isHeader ? 'Table Header' : 'Row -- ' + cells[0];
      const row = makeFrame({
        parent, name: rowName,
        width: TABLE_WIDTH, height: 100,
        paddingTop: 16, paddingRight: 0, paddingBottom: 16, paddingLeft: 0,
        noFill: true,
      });
      row.layoutMode = 'HORIZONTAL';
      row.itemSpacing = 0;
      row.layoutSizingHorizontal = 'FIXED';

      for (let i = 0; i < cells.length; i++) {
        const cellName = (isHeader ? 'Header' : 'Cell') + ' ' + (i + 1);
        const cell = makeFrame({
          parent: row, name: cellName,
          width: TABLE_COLUMN_WIDTHS[i], height: 100,
          paddingTop: 0, paddingRight: 8, paddingBottom: 0, paddingLeft: 8,
          counterAxisAlignItems: 'CENTER',
          noFill: true,
        });
        cell.layoutMode = 'HORIZONTAL';
        cell.itemSpacing = 0;
        cell.layoutSizingHorizontal = 'FIXED';

        const textName = (isHeader ? 'Header' : 'Cell') + ' Text ' + (i + 1);
        const textStyle = isHeader ? 'B5 Regular' : 'B3 Regular';
        const t = await makeText({ parent: cell, name: textName, text: cells[i], style: textStyle });
        await bindFill(t, 'color-dark');
      }
    }

    // Header row
    await addTableRow(table, spec.breakpointTable.headers, true);
    await addDivider(table);

    // Data rows
    for (const row of spec.breakpointTable.rows) {
      await addTableRow(table, [row.screenWidth, row.columns, row.device, row.columnWidth], false);
      await addDivider(table);
    }
  `
}
