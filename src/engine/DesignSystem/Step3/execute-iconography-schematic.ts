/**
 * @file Execute Step 3 iconography schematic via single use_figma call
 * @module engine/step3/execute-iconography-schematic
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/schematic-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 2 -- migrate from sequential bridge calls to single use_figma script
 */

import type { DesignVariableMap } from '../../../types/variables'
import type { IconographySchematicSpec } from './types'
import { makeCallUseFigma, type CallFigmaTool } from '../../figma/use-figma-runner'
import { buildTokenPathMap, scriptPreamble } from '../../figma/schematic-script-utils'

export interface Step3IconographyExecutionResult {
  pageId: string
  frameId: string
  createdNodes: number
  placedIcons: number
  fallbackLabels: number
}

export async function executeIconographySchematic(
  spec: IconographySchematicSpec,
  variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
): Promise<Step3IconographyExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  const tokenNames = collectTokenNames(spec)
  const tokenPathMap = buildTokenPathMap(tokenNames)
  const iconSize = resolveIconSize(spec.iconSizeToken, variables)

  const script = generateIconographySchematicScript(spec, iconSize, tokenPathMap)
  const result = await callUseFigma(script, 'Build iconography schematic page') as Step3IconographyExecutionResult

  return result
}

// ---------------------------------------------------------------------------
// Token collection -- gather all token names used in this schematic
// ---------------------------------------------------------------------------

function collectTokenNames(spec: IconographySchematicSpec): string[] {
  const tokens = new Set<string>([
    'color-light',
    'color-dark',
    'outline',
    'neutral-500',
    spec.iconSizeToken,
    spec.strokeToken,
  ])
  return [...tokens]
}

// ---------------------------------------------------------------------------
// Icon size resolution -- pre-compute the numeric icon size from variables
// ---------------------------------------------------------------------------

function resolveIconSize(tokenName: string, variables: DesignVariableMap): number {
  const variable = variables[tokenName]
  if (!variable || variable.$type !== 'number' || typeof variable.$value !== 'number') {
    throw new Error(`Step 3 could not resolve numeric token "${tokenName}".`)
  }
  return variable.$value
}

// ---------------------------------------------------------------------------
// Script generator
// ---------------------------------------------------------------------------

function generateIconographySchematicScript(
  spec: IconographySchematicSpec,
  iconSize: number,
  tokenPathMap: Record<string, string>,
): string {
  return `
    ${scriptPreamble(tokenPathMap)}

    const spec = ${JSON.stringify(spec)};
    const ICON_SIZE = ${JSON.stringify(iconSize)};

    const PAGE_WIDTH = 1400;
    const CONTENT_WIDTH = 1240;
    const PAGE_PADDING = 80;

    let _placedIcons = 0;
    let _fallbackLabels = 0;

    // --- Helper: normalize icon name for lookup ---
    function normalizeIconName(name) {
      return name.trim().toLowerCase().replace(/\\s+/g, '-');
    }

    // --- Helper: title case for fallback labels ---
    function toTitleCase(name) {
      return name.split('-').map(function(p) {
        return p.charAt(0).toUpperCase() + p.slice(1);
      }).join(' ');
    }

    // --- Build component registry from local components ---
    const _allComponents = figma.root.findAllWithCriteria({ types: ['COMPONENT'] });
    const COMP_REG = {};
    for (const comp of _allComponents) {
      COMP_REG[normalizeIconName(comp.name)] = comp;
    }

    // --- Helper: divider ---
    async function addDivider(parent) {
      const d = makeLine({ parent, name: 'Divider', length: CONTENT_WIDTH, strokeWeight: 1 });
      await bindStroke(d, 'outline');
    }

    // --- Helper: place icon or fallback ---
    async function placeIcon(parent, iconName) {
      const normalized = normalizeIconName(iconName);
      const comp = COMP_REG[normalized];
      if (comp) {
        const inst = comp.createInstance();
        parent.appendChild(inst);
        inst.resize(ICON_SIZE, ICON_SIZE);
        _n++;
        _placedIcons++;
      } else {
        const label = await makeText({
          parent,
          name: iconName + ' Fallback',
          text: toTitleCase(iconName),
          style: 'Caption Regular',
        });
        _fallbackLabels++;
      }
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

    await addDivider(root);

    // --- Category sections ---
    for (const category of spec.categories) {
      const section = makeFrame({
        parent: root, name: category.title,
        width: CONTENT_WIDTH, height: 100,
        layoutMode: 'VERTICAL', itemSpacing: 20,
        fillH: true, noFill: true,
      });

      const catTitle = await makeText({
        parent: section,
        name: category.title + ' Title',
        text: category.title.toUpperCase(),
        style: 'Overline Medium',
      });
      await bindFill(catTitle, 'color-dark');

      const catDesc = await makeText({
        parent: section,
        name: category.title + ' Description',
        text: category.description,
        style: 'B3 Regular',
      });
      await bindFill(catDesc, 'color-dark');

      for (const row of category.rows) {
        const rowFrame = makeFrame({
          parent: section, name: row.id,
          width: CONTENT_WIDTH, height: 100,
          layoutMode: 'HORIZONTAL', itemSpacing: 0,
          fillH: true, noFill: true,
          primaryAxisAlignItems: 'SPACE_BETWEEN',
          counterAxisAlignItems: 'CENTER',
        });

        for (const icon of row.icons) {
          await placeIcon(rowFrame, icon.name);
        }
      }

      await addDivider(section);
    }

    // --- Footer badge ---
    const footer = makeFrame({
      parent: root, name: 'Footer',
      width: CONTENT_WIDTH, height: 100,
      layoutMode: 'HORIZONTAL', itemSpacing: 16,
      fillH: true, noFill: true,
      primaryAxisAlignItems: 'SPACE_BETWEEN',
      counterAxisAlignItems: 'CENTER',
    });

    const sourceLabel = await makeText({
      parent: footer, name: 'Source',
      text: 'Source: local Figma component library / Lucide',
      style: 'B3 Regular',
    });
    await bindFill(sourceLabel, 'color-dark');

    const badge = makeFrame({
      parent: footer, name: 'Icon Count Badge',
      width: 280, height: 40,
      layoutMode: 'HORIZONTAL', itemSpacing: 0,
      paddingTop: 8, paddingRight: 16,
      paddingBottom: 8, paddingLeft: 16,
      noFill: true,
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
    });
    badge.strokes = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
    badge.strokeWeight = 1;
    await bindStroke(badge, 'outline');

    const badgeLabel = await makeText({
      parent: badge, name: 'Badge Label',
      text: spec.footerBadge.label.toUpperCase(),
      style: 'Overline Medium',
    });
    await bindFill(badgeLabel, 'color-dark');

    return json.safe({
      pageId: page.id,
      frameId: root.id,
      createdNodes: _n,
      placedIcons: _placedIcons,
      fallbackLabels: _fallbackLabels,
    });
  `
}
