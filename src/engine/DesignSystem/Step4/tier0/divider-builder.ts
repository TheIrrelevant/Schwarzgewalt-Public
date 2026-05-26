/**
 * @file Divider component-set script generator for Tier 0
 * @module engine/step4/tier0/divider-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — migrate to use_figma script generator
 *
 * Orientation (horizontal/vertical) x Appearance (subtle/strong) = 4 variants.
 * Structure: ComponentNode (auto-layout, HUG) > Line (stroke center, FILL)
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import dividerTokensJson from '../../../../../Library/Component Tokens/Tier-0/divider-tokens.json'

const dividerTokens = dividerTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(dividerTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thin')
  tokens.add('border-width-medium')
  return [...tokens]
}

export function generateDividerScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(dividerTokens)};
    const ORIENTATIONS = ['horizontal', 'vertical'];
    const APPEARANCES = ['subtle', 'strong'];
    const STROKE_WEIGHT = { subtle: 1, strong: 2 };
    const COL_WIDTH = 240;
    const ROW_HEIGHT = 140;

    function resolveAlias(appearance) {
      const key = 'divider/' + appearance + '/stroke';
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    const components = [];

    for (let oi = 0; oi < ORIENTATIONS.length; oi++) {
      const orientation = ORIENTATIONS[oi];
      for (let ai = 0; ai < APPEARANCES.length; ai++) {
        const appearance = APPEARANCES[ai];
        const weight = STROKE_WEIGHT[appearance];
        const isHorizontal = orientation === 'horizontal';
        const layoutDir = isHorizontal ? 'HORIZONTAL' : 'VERTICAL';

        const comp = makeComponent({
          name: 'Orientation=' + orientation + ', Appearance=' + appearance,
          width: isHorizontal ? 200 : weight,
          height: isHorizontal ? weight : 100,
          layoutMode: layoutDir,
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          noFill: true,
        });
        // Primary axis HUG is fine (line fills it), but counter axis must be FIXED
        // to preserve stroke height — HUG shrinks to 0px (line geometry is 0px)
        if (isHorizontal) {
          comp.counterAxisSizingMode = 'FIXED';
          comp.resize(200, weight);
        } else {
          comp.counterAxisSizingMode = 'FIXED';
          comp.resize(weight, 100);
        }
        comp.x = oi * COL_WIDTH;
        comp.y = ai * ROW_HEIGHT;

        // Line child
        const line = figma.createLine();
        line.name = 'Line';
        comp.appendChild(line);
        line.resize(isHorizontal ? 200 : 100, 0);
        _n++;

        if (!isHorizontal) {
          line.rotation = 90;
        }

        // Set stroke baseline FIRST, then bind token
        line.strokes = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
        line.strokeWeight = weight;
        line.strokeAlign = 'CENTER';
        bindStroke(line, resolveAlias(appearance));

        // Bind strokeWeight token
        bindSpacing(line, 'strokeWeight', appearance === 'subtle' ? 'border-width-thin' : 'border-width-medium');

        // Line FILL inside auto-layout
        line.layoutSizingHorizontal = 'FILL';
        line.layoutSizingVertical = 'FILL';

        components.push(comp);
      }
    }

    const set = combineVariants(components, 'Divider');
    const totalWidth = ORIENTATIONS.length * COL_WIDTH + 40;
    const totalHeight = APPEARANCES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
