/**
 * @file Tooltip component-set script generator for Tier 4
 * @module engine/step4/tier4/tooltip-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/tooltip-tokens.json.
 * Dark background (neutral-900), white text (color-light), no arrow.
 * Position variant axis: top, bottom, left, right (4 variants).
 * TEXT component property for Content.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import tooltipTokensJson from '../../../../../Library/Component Tokens/Tier-4/tooltip-tokens.json'

const tooltipTokens = tooltipTokensJson as unknown as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(tooltipTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('space-1')
  tokens.add('space-4')
  tokens.add('corner-sm')
  return [...tokens]
}

export function generateTooltipScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const POSITIONS = ['top', 'bottom', 'left', 'right'];
    const COL_WIDTH = 280;
    const TEXT_STYLE_NAME = 'B4 Regular';

    const components = [];

    for (let i = 0; i < POSITIONS.length; i++) {
      const position = POSITIONS[i];
      const x = i * COL_WIDTH;

      // Root component — dark fill, HUG sizing, horizontal layout
      const comp = makeComponent({
        name: 'Position=' + position,
        layoutMode: 'HORIZONTAL',
        hugH: true,
        hugV: true,
        width: 240,
        height: 28,
        paddingTop: 4,
        paddingRight: 4,
        paddingBottom: 4,
        paddingLeft: 4,
        itemSpacing: 0,
        primaryAxisAlignItems: 'CENTER',
        counterAxisAlignItems: 'CENTER',
        cornerRadius: 3,
      });
      comp.x = x;
      comp.y = 0;
      comp.clipsContent = false;

      // Set dark fill placeholder then bind token
      comp.fills = [{ type: 'SOLID', color: { r: 0.086, g: 0.102, b: 0.114 } }];
      bindFill(comp, 'tooltip/fill');

      // Bind padding to space-1 token
      bindSpacing(comp, 'paddingTop', 'space-1');
      bindSpacing(comp, 'paddingRight', 'space-1');
      bindSpacing(comp, 'paddingBottom', 'space-1');
      bindSpacing(comp, 'paddingLeft', 'space-1');

      // Bind corner radius token
      bindCornerRadius(comp, 'corner-sm');

      // Content text node
      const textInfo = getStyleInfo(TEXT_STYLE_NAME);
      await figma.loadFontAsync(textInfo.fontName);
      const textNode = figma.createText();
      textNode.name = 'Content';
      comp.appendChild(textNode);
      textNode.textStyleId = textInfo.id;
      textNode.characters = 'Tooltip text';
      _n++;

      // Bind text color token
      textNode.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      bindFill(textNode, 'tooltip/text');

      // Add Content TEXT component property
      const contentPropId = addProperty(comp, 'Content', 'TEXT', 'Tooltip text');
      setReference(textNode, 'characters', contentPropId);

      components.push(comp);
    }

    // Combine as component set
    const set = combineVariants(components, 'Tooltip');

    // GRID layout with space-4 token binding
    applyGrid(set, POSITIONS.length, 32);
    set.layoutSizingHorizontal = 'HUG';
    set.layoutSizingVertical = 'HUG';
    bindSpacing(set, 'paddingTop', 'space-4');
    bindSpacing(set, 'paddingRight', 'space-4');
    bindSpacing(set, 'paddingBottom', 'space-4');
    bindSpacing(set, 'paddingLeft', 'space-4');
    bindSpacing(set, 'itemSpacing', 'space-4');
    bindSpacing(set, 'counterAxisSpacing', 'space-4');

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
