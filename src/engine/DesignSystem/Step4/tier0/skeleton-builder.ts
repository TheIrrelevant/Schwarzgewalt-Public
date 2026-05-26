/**
 * @file Skeleton component-set script generator for Tier 0
 * @module engine/step4/tier0/skeleton-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — migrate to use_figma script generator
 *
 * Shape (line/circle/rectangle) x Size (sm/md/lg) = 9 variants.
 * Each variant is a filled ComponentNode with token-bound fill color.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import skeletonTokensJson from '../../../../../Library/Component Tokens/Tier-0/skeleton-tokens.json'

const skeletonTokens = skeletonTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(skeletonTokens.aliases)) {
    tokens.add(key)
  }
  return [...tokens]
}

export function generateSkeletonScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(skeletonTokens)};
    const SHAPES = ['line', 'circle', 'rectangle'];
    const SIZES = Object.keys(tokenData.sizes);
    const COL_WIDTH = 200;
    const ROW_HEIGHT = 100;

    function resolveAlias(property) {
      const key = 'skeleton/' + property;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function getShapeDimensions(sizeSpec, shape) {
      const dims = sizeSpec[shape];
      if (!dims) return { width: 120, height: 48 };
      return { width: dims.width, height: dims.height };
    }

    const components = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];

      for (let shi = 0; shi < SHAPES.length; shi++) {
        const shape = SHAPES[shi];
        const shapeSpec = tokenData.shapes[shape];
        const dims = getShapeDimensions(sizeSpec, shape);

        const comp = makeComponent({
          name: 'Shape=' + shape + ', Size=' + size,
          width: dims.width,
          height: dims.height,
          noFill: true,
        });
        comp.x = shi * COL_WIDTH;
        comp.y = si * ROW_HEIGHT;

        if (shapeSpec && shapeSpec.radius !== undefined) {
          comp.cornerRadius = shapeSpec.radius;
        }

        // Skeleton gets a solid fill bound to token
        comp.fills = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
        bindFill(comp, resolveAlias('fill'));

        components.push(comp);
      }
    }

    const set = combineVariants(components, 'Skeleton');
    const totalWidth = SHAPES.length * COL_WIDTH + 40;
    const totalHeight = SIZES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
