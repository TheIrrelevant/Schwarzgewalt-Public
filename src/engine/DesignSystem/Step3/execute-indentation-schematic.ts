/**
 * @file Execute Step 3 indentation schematic via single use_figma call
 * @module engine/step3/execute-indentation-schematic
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/schematic-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 2 -- migrate from sequential bridge calls to single use_figma script
 */

import type { DesignVariableMap } from '../../../types/variables'
import type { IndentationSchematicSpec } from './types'
import { makeCallUseFigma, type CallFigmaTool } from '../../figma/use-figma-runner'
import { buildTokenPathMap, scriptPreamble } from '../../figma/schematic-script-utils'

export interface Step3IndentationExecutionResult {
  pageId: string
  frameId: string
  createdNodes: number
}

export async function executeIndentationSchematic(
  spec: IndentationSchematicSpec,
  _variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
): Promise<Step3IndentationExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  const tokenNames = collectTokenNames(spec)
  const tokenPathMap = buildTokenPathMap(tokenNames)

  const script = generateIndentationSchematicScript(spec, tokenPathMap)
  const result = await callUseFigma(script, 'Build indentation schematic page') as Step3IndentationExecutionResult

  return result
}

// ---------------------------------------------------------------------------
// Token collection -- gather all token names used in this schematic
// ---------------------------------------------------------------------------

function collectTokenNames(spec: IndentationSchematicSpec): string[] {
  const tokens = new Set<string>(['color-light', 'color-dark', 'outline'])

  for (const step of spec.scaleSection.steps) {
    tokens.add(step.token)
  }

  tokens.add(spec.exampleSection.annotationToken)

  return [...tokens]
}

// ---------------------------------------------------------------------------
// Script generator
// ---------------------------------------------------------------------------

function generateIndentationSchematicScript(
  spec: IndentationSchematicSpec,
  tokenPathMap: Record<string, string>,
): string {
  return `
    ${scriptPreamble(tokenPathMap)}

    const spec = ${JSON.stringify(spec)};

    const PAGE_WIDTH = 1400;
    const CONTENT_WIDTH = 1240;
    const PAGE_PADDING = 80;
    const SECTION_GAP = 64;
    const HEADER_PADDING = 10;
    const HEADER_GAP = 16;
    const SCALE_SECTION_HEIGHT = 87;
    const SCALE_SECTION_PADDING = 10;
    const SCALE_STEP_GAP = 32;
    const SCALE_BAR_HEIGHT = 24;
    const SCALE_STEP_INSET = 10;
    const SCALE_STEP_LABEL_GAP = 8;
    const EXAMPLE_CARD_WIDTH = 1240;
    const ANNOTATION_FRAME_HEIGHT = 8;
    const ANNOTATION_LINE_X = 260;
    const ANNOTATION_LINE_LENGTH = 180;
    const BUTTON_WIDTH = 126;
    const BUTTON_HEIGHT = 37;
    const BUTTON_PADDING_X = 24;
    const FOOTER_NOTE_WIDTH = 878;

    // --- Font loading helper (no text style registry -- hardcoded fonts) ---

    async function makeRawText(opts) {
      const t = figma.createText();
      if (opts.name) t.name = opts.name;
      if (opts.parent) opts.parent.appendChild(t);

      const fontName = { family: opts.fontFamily, style: opts.fontStyle };
      await figma.loadFontAsync(fontName);
      t.fontName = fontName;
      if (opts.fontSize !== undefined) t.fontSize = opts.fontSize;
      if (opts.lineHeight !== undefined) {
        t.lineHeight = { value: opts.lineHeight, unit: 'PIXELS' };
      }

      if (opts.text !== undefined) t.characters = opts.text;

      if (opts.width !== undefined && opts.height !== undefined) {
        t.resize(opts.width, opts.height);
      }
      if (opts.x !== undefined) t.x = opts.x;
      if (opts.y !== undefined) t.y = opts.y;
      if (opts.fillH) t.layoutSizingHorizontal = 'FILL';
      if (opts.fixedH) t.layoutSizingHorizontal = 'FIXED';
      if (opts.hugH) t.layoutSizingHorizontal = 'HUG';
      if (opts.hugV) t.layoutSizingVertical = 'HUG';

      _n++;
      return t;
    }

    function textWidthForValue(value, fontSize) {
      const digits = String(value).length;
      const baseWidth = digits === 1 ? 8 : digits === 2 ? 16 : 24;
      return Math.max(baseWidth, Math.ceil((fontSize * digits) * 0.66));
    }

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
      itemSpacing: SECTION_GAP,
      paddingTop: PAGE_PADDING, paddingRight: PAGE_PADDING,
      paddingBottom: PAGE_PADDING, paddingLeft: PAGE_PADDING,
    });
    root.x = spec.position.x;
    root.y = spec.position.y;
    await bindFill(root, 'color-light');

    // --- Header ---
    const header = makeFrame({
      parent: root, name: 'Header',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: HEADER_GAP,
      paddingTop: HEADER_PADDING, paddingRight: HEADER_PADDING,
      paddingBottom: HEADER_PADDING, paddingLeft: HEADER_PADDING,
      noFill: true,
    });

    const secNum = await makeRawText({
      parent: header, name: 'Section Number',
      text: spec.header.sectionNumber,
      width: 13, height: 18,
      fontFamily: 'Avenir', fontStyle: 'Light',
      fontSize: 12, lineHeight: 18,
    });
    const title = await makeRawText({
      parent: header, name: 'Title',
      text: spec.header.title,
      width: 162, height: 37,
      fontFamily: 'Warbler Deck', fontStyle: 'Bold',
      fontSize: 31, lineHeight: 37,
    });
    const desc = await makeRawText({
      parent: header, name: 'Description',
      text: spec.header.description,
      width: 1220, height: 36,
      fontFamily: 'Avenir', fontStyle: 'Light',
      fontSize: 12, lineHeight: 18,
    });
    await bindFill(secNum, 'color-dark');
    await bindFill(title, 'color-dark');
    await bindFill(desc, 'color-dark');

    // --- Divider helper ---
    async function addDivider(parent) {
      const d = makeLine({ parent, name: 'Divider', length: CONTENT_WIDTH, strokeWeight: 1 });
      await bindStroke(d, 'outline');
    }

    await addDivider(root);

    // --- Spacing scale ---
    const scaleSection = makeFrame({
      parent: root, name: 'Spacing Scale',
      width: CONTENT_WIDTH, height: SCALE_SECTION_HEIGHT,
      layoutMode: 'HORIZONTAL', itemSpacing: SCALE_STEP_GAP,
      paddingTop: SCALE_SECTION_PADDING, paddingRight: SCALE_SECTION_PADDING,
      paddingBottom: SCALE_SECTION_PADDING, paddingLeft: SCALE_SECTION_PADDING,
      noFill: true,
    });
    scaleSection.counterAxisSizingMode = 'FIXED';

    for (const step of spec.scaleSection.steps) {
      const stepFrame = makeFrame({
        parent: scaleSection, name: 'Step ' + step.value,
        width: 100, height: 100,
        layoutMode: 'VERTICAL', itemSpacing: SCALE_STEP_LABEL_GAP,
        paddingTop: SCALE_STEP_INSET, paddingRight: SCALE_STEP_INSET,
        paddingBottom: SCALE_STEP_INSET, paddingLeft: SCALE_STEP_INSET,
        noFill: true,
      });

      const bar = makeRect({
        parent: stepFrame, name: 'Bar ' + step.value + 'px',
        width: step.value, height: SCALE_BAR_HEIGHT,
      });
      await bindFill(bar, 'outline');
      await helpers.variables.bind(bar.id, 'width', getVarId(step.token));

      const label = await makeRawText({
        parent: stepFrame, name: 'Label',
        text: String(step.value),
        width: textWidthForValue(step.value, 12), height: 15,
        fontFamily: 'Inter', fontStyle: 'Regular',
        fontSize: 12, lineHeight: 14.522727012634277,
      });
      await bindFill(label, 'color-dark');
    }

    await addDivider(root);

    // --- Example card ---
    const card = makeFrame({
      parent: root, name: 'Example Card',
      width: EXAMPLE_CARD_WIDTH, height: 100,
      layoutMode: 'VERTICAL', itemSpacing: 0,
      noFill: true,
    });
    card.clipsContent = false;

    const exTitle = await makeRawText({
      parent: card, name: 'EXAMPLE OF USE',
      text: spec.exampleSection.title,
      width: 104, height: 15,
      fontFamily: 'Inter', fontStyle: 'Semi Bold',
      fontSize: 12, lineHeight: 14.522727012634277,
    });
    await bindFill(exTitle, 'color-dark');

    // --- Annotation helper ---
    async function addAnnotation(parent) {
      const annFrame = makeFrame({
        parent, name: 'Ann top 12',
        width: EXAMPLE_CARD_WIDTH, height: ANNOTATION_FRAME_HEIGHT,
        layoutMode: 'VERTICAL', itemSpacing: 0,
        noFill: true,
      });
      annFrame.clipsContent = false;
      annFrame.layoutSizingHorizontal = 'FILL';
      annFrame.primaryAxisAlignItems = 'SPACE_BETWEEN';
      annFrame.counterAxisAlignItems = 'MAX';
      annFrame.counterAxisSizingMode = 'FIXED';
      await helpers.variables.bind(annFrame.id, 'height', getVarId('space-3'));

      const topLine = makeLine({
        parent: annFrame, name: 'Ann Top 12',
        length: ANNOTATION_LINE_LENGTH, strokeWeight: 1,
      });
      topLine.x = ANNOTATION_LINE_X;
      topLine.y = 0;
      await bindStroke(topLine, 'outline');

      const annLabel = await makeRawText({
        parent: annFrame, name: 'Label 12',
        text: String(spec.exampleSection.annotationValue),
        fontFamily: 'Inter', fontStyle: 'Medium',
        fontSize: 11, lineHeight: 13.3125,
        x: 428, y: -2.5,
        hugH: true, hugV: true,
      });
      await bindFill(annLabel, 'outline');

      const bottomLine = makeLine({
        parent: annFrame, name: 'Ann Bottom 12',
        length: ANNOTATION_LINE_LENGTH, strokeWeight: 1,
      });
      bottomLine.x = ANNOTATION_LINE_X;
      bottomLine.y = ANNOTATION_FRAME_HEIGHT;
      await bindStroke(bottomLine, 'outline');
    }

    // Overline row
    const overlineFrame = makeFrame({
      parent: card, name: 'Overline',
      width: 100, height: 100,
      layoutMode: 'HORIZONTAL', itemSpacing: 0,
      noFill: true,
    });
    const overline = await makeRawText({
      parent: overlineFrame, name: 'Overline',
      text: spec.exampleSection.overline,
      width: 73, height: 15,
      fontFamily: 'Inter', fontStyle: 'Semi Bold',
      fontSize: 12, lineHeight: 14.522727012634277,
    });
    await bindFill(overline, 'color-dark');

    await addAnnotation(card);

    // Headline row
    const headerFrame = makeFrame({
      parent: card, name: 'Header',
      width: 100, height: 100,
      layoutMode: 'HORIZONTAL', itemSpacing: 0,
      noFill: true,
    });
    const headline = await makeRawText({
      parent: headerFrame, name: 'Headline',
      text: spec.exampleSection.headline,
      width: 265, height: 68,
      fontFamily: 'Inter', fontStyle: 'Bold',
      fontSize: 28, lineHeight: 33.8863639831543,
    });
    await bindFill(headline, 'color-dark');

    // Body row
    const bodyFrame = makeFrame({
      parent: card, name: 'Body',
      width: 440, height: 100,
      layoutMode: 'HORIZONTAL', itemSpacing: 0,
      noFill: true,
    });
    const bodyText = await makeRawText({
      parent: bodyFrame, name: 'Body',
      text: spec.exampleSection.body,
      width: 440, height: 85,
      fontFamily: 'Inter', fontStyle: 'Regular',
      fontSize: 14, lineHeight: 16.94318199157715,
      fixedH: true, hugV: true,
    });
    await bindFill(bodyText, 'color-dark');

    await addAnnotation(card);

    // Button
    const btn = makeFrame({
      parent: card, name: 'Button',
      width: BUTTON_WIDTH, height: BUTTON_HEIGHT,
      layoutMode: 'HORIZONTAL', itemSpacing: 0,
      paddingTop: 10, paddingRight: BUTTON_PADDING_X,
      paddingBottom: 10, paddingLeft: BUTTON_PADDING_X,
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
    });
    btn.counterAxisSizingMode = 'FIXED';
    await bindFill(btn, 'color-dark');

    const btnLabel = await makeRawText({
      parent: btn, name: 'Button Label',
      text: spec.exampleSection.buttonLabel,
      width: 78, height: 17,
      fontFamily: 'Inter', fontStyle: 'Semi Bold',
      fontSize: 14, lineHeight: 16.94318199157715,
    });
    await bindFill(btnLabel, 'color-light');

    await addAnnotation(card);

    // --- Footer note ---
    const footer = await makeRawText({
      parent: root, name: 'Footer Note',
      text: spec.footerNote,
      width: FOOTER_NOTE_WIDTH, height: 15,
      fontFamily: 'Inter', fontStyle: 'Regular',
      fontSize: 12, lineHeight: 14.522727012634277,
    });
    await bindFill(footer, 'color-dark');

    return json.safe({ pageId: page.id, frameId: root.id, createdNodes: _n });
  `
}
