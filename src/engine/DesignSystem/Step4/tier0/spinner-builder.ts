/**
 * @file Spinner component-set script generator for Tier 0
 * @module engine/step4/tier0/spinner-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — migrate to use_figma script generator
 *
 * Uses Lucide loader-circle icon instance per variant.
 * Size (sm/md/lg) x Appearance (default/success/error) = 9 variants.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import spinnerTokensJson from '../../../../../Library/Component Tokens/Tier-0/spinner-tokens.json'

const spinnerTokens = spinnerTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(spinnerTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thick')
  return [...tokens]
}

export function generateSpinnerScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(spinnerTokens)};
    const APPEARANCES = ['default', 'success', 'error'];
    const SIZES = Object.keys(tokenData.sizes);
    const COL_WIDTH = 80;
    const ROW_HEIGHT = 80;

    function resolveAlias(appearance) {
      const key = 'spinner/' + appearance + '/stroke';
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    // Resolve Lucide loader-circle icon
    const PREFERRED_ICONS = ['loader-circle', 'loader', 'loader-pinwheel'];
    let iconComp = null;
    for (const name of PREFERRED_ICONS) {
      iconComp = findComponent(name);
      if (iconComp) break;
    }

    const components = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];
      const spinnerSize = sizeSpec.spinnerSize || sizeSpec.iconSize || 24;

      for (let ai = 0; ai < APPEARANCES.length; ai++) {
        const appearance = APPEARANCES[ai];

        const comp = makeComponent({
          name: 'Size=' + size + ', Appearance=' + appearance,
          width: spinnerSize,
          height: spinnerSize,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          noFill: true,
          cornerRadius: 999,
        });
        comp.x = ai * COL_WIDTH;
        comp.y = si * ROW_HEIGHT;

        // Lucide icon instance
        if (iconComp) {
          const inst = makeInstance(iconComp, comp);
          clearFill(inst);
          inst.resize(spinnerSize, spinnerSize);

          // Resolve vector child — icons are stroke-only
          const vecChild = findVectorChild(inst);
          if (vecChild) {
            // Set stroke baseline FIRST, then bind token
            setStroke(vecChild, 2, resolveAlias(appearance));
            bindSpacing(vecChild, 'strokeWeight', 'border-width-thick');
          }
        }

        components.push(comp);
      }
    }

    const set = combineVariants(components, 'Spinner');
    const totalWidth = APPEARANCES.length * COL_WIDTH + 40;
    const totalHeight = SIZES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
