/**
 * @file IconButton component-set script generator for Tier 1
 * @module engine/step4/tier1/icon-button-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Size (sm/md/lg) x Appearance (7) x Outline (false/true) x Shape (square/circle) x State (default/hover/active/focused/disabled/loading) = 504 variants.
 * Square/circle frame with centered icon. INSTANCE_SWAP property for icon swapping from assets.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import iconButtonTokensJson from '../../../../../Library/Component Tokens/Tier-1/icon-button-tokens.json'

const iconButtonTokens = iconButtonTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(iconButtonTokens.aliases)) {
    tokens.add(key)
  }
  for (const size of Object.values(iconButtonTokens.sizes)) {
    const s = size as Record<string, unknown>
    if (s.spacingToken) tokens.add(s.spacingToken as string)
    if (s.cornerRadiusToken) tokens.add(s.cornerRadiusToken as string)
  }
  tokens.add('border-width-thin')
  tokens.add('border-width-thick')
  tokens.add('icon-sm')
  tokens.add('icon-md')
  tokens.add('icon-lg')
  tokens.add('corner-sm')
  tokens.add('corner-md')
  tokens.add('corner-full')
  return [...tokens]
}

export function generateIconButtonScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(iconButtonTokens)};
    const SIZES = ['sm', 'md', 'lg'];
    const APPEARANCES = ['default', 'primary', 'danger', 'warning', 'info', 'success', 'subtle'];
    const OUTLINES = [false, true];
    const SHAPES = ['square', 'circle'];
    const STATES = ['default', 'hover', 'active', 'focused', 'disabled', 'loading'];
    const COL_WIDTH = 80;
    const ROW_HEIGHT = 60;

    function resolveAliasKey(appearance, slot, outline) {
      return outline
        ? 'icon-button/' + appearance + '/outline/' + slot
        : 'icon-button/' + appearance + '/' + slot;
    }

    function resolveAlias(appearance, slot, outline) {
      const key = resolveAliasKey(appearance, slot, outline);
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function tryResolveAlias(appearance, slot, outline) {
      const key = resolveAliasKey(appearance, slot, outline);
      return tokenData.aliases[key] ? key : null;
    }

    function resolveFillAlias(appearance, outline, state) {
      if (state === 'hover') return tryResolveAlias(appearance, 'hover/fill', outline) || resolveAlias(appearance, 'fill', outline);
      if (state === 'active') return tryResolveAlias(appearance, 'active/fill', outline) || resolveAlias(appearance, 'fill', outline);
      if (state === 'disabled') return tryResolveAlias(appearance, 'disabled/fill', outline) || resolveAlias(appearance, 'fill', outline);
      return resolveAlias(appearance, 'fill', outline);
    }

    function resolveIconAlias(appearance, outline, state) {
      if (state === 'disabled') return tryResolveAlias(appearance, 'disabled/icon', outline) || resolveAlias(appearance, 'icon', outline);
      return resolveAlias(appearance, 'icon', outline);
    }

    function resolveBorderAlias(appearance, outline, state) {
      if (state === 'disabled') return tryResolveAlias(appearance, 'disabled/border', outline) || resolveAlias(appearance, 'border', outline);
      return resolveAlias(appearance, 'border', outline);
    }

    // Resolve icons
    const ICON_NAMES = ['plus', 'settings', 'search', 'star'];
    let defaultIconComp = null;
    for (const name of ICON_NAMES) {
      defaultIconComp = findComponent(name);
      if (defaultIconComp) break;
    }

    const SPINNER_NAMES = ['loader-circle', 'loader', 'loader-pinwheel'];
    let spinnerIconComp = null;
    for (const name of SPINNER_NAMES) {
      spinnerIconComp = findComponent(name);
      if (spinnerIconComp) break;
    }

    const COLS_PER_SHAPE = STATES.length;
    const COLS_PER_OUTLINE = SHAPES.length * COLS_PER_SHAPE;
    const SIZE_BLOCK_WIDTH = (2 * COLS_PER_OUTLINE) * COL_WIDTH + 40;

    const components = [];
    const iconSwapNodes = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];

      for (let ai = 0; ai < APPEARANCES.length; ai++) {
        const appearance = APPEARANCES[ai];

        for (let oi = 0; oi < OUTLINES.length; oi++) {
          const outline = OUTLINES[oi];

          for (let shi = 0; shi < SHAPES.length; shi++) {
            const shape = SHAPES[shi];

            for (let sti = 0; sti < STATES.length; sti++) {
              const state = STATES[sti];
              const isLoading = state === 'loading';

              const x = si * SIZE_BLOCK_WIDTH + (oi * COLS_PER_OUTLINE + shi * COLS_PER_SHAPE + sti) * COL_WIDTH;
              const y = ai * ROW_HEIGHT;

              // Root component — HUG x HUG, padding via token
              const comp = makeComponent({
                name: 'Size=' + size + ', Appearance=' + appearance + ', Outline=' + outline + ', Shape=' + shape + ', State=' + state,
                width: sizeSpec.height,
                height: sizeSpec.height,
                layoutMode: 'HORIZONTAL',
                primaryAxisAlignItems: 'CENTER',
                counterAxisAlignItems: 'CENTER',
                paddingTop: sizeSpec.paddingY,
                paddingRight: sizeSpec.paddingX,
                paddingBottom: sizeSpec.paddingY,
                paddingLeft: sizeSpec.paddingX,
                hugH: true,
                hugV: true,
                noFill: true,
              });
              comp.x = x;
              comp.y = y;
              comp.clipsContent = false;

              // Bind padding to spacing token
              bindSpacing(comp, 'paddingTop', sizeSpec.spacingToken);
              bindSpacing(comp, 'paddingRight', sizeSpec.spacingToken);
              bindSpacing(comp, 'paddingBottom', sizeSpec.spacingToken);
              bindSpacing(comp, 'paddingLeft', sizeSpec.spacingToken);

              // Corner radius — circle=full, square=size-based token
              const cornerRadiusToken = shape === 'circle'
                ? 'corner-full'
                : (size === 'lg' ? 'corner-md' : 'corner-sm');
              comp.cornerRadius = shape === 'circle' ? 999 : sizeSpec.cornerRadius;
              bindCornerRadius(comp, cornerRadiusToken);

              // Fill
              comp.fills = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
              bindFill(comp, resolveFillAlias(appearance, outline, state));

              // Border — outline variants always have stroke
              if (outline) {
                setStroke(comp, 1, resolveBorderAlias(appearance, outline, state));
                bindSpacing(comp, 'strokeWeight', 'border-width-thin');
              }

              // Focus ring overrides border
              if (state === 'focused') {
                const focusKey = tokenData.aliases['icon-button/state/focused/focus-ring']
                  ? 'icon-button/state/focused/focus-ring'
                  : null;
                setStroke(comp, 2, focusKey || resolveBorderAlias(appearance, outline, state));
                bindSpacing(comp, 'strokeWeight', 'border-width-thick');
                comp.strokeAlign = 'OUTSIDE';
              }

              const iconSizeToken = 'icon-' + size;

              if (isLoading) {
                // Loading state: spinner only
                if (spinnerIconComp) {
                  const spinnerInst = makeInstance(spinnerIconComp, comp);
                  spinnerInst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
                  bindSpacing(spinnerInst, 'width', iconSizeToken);
                  bindSpacing(spinnerInst, 'height', iconSizeToken);
                  clearFill(spinnerInst);
                  const spinnerVec = findVectorChild(spinnerInst);
                  if (spinnerVec) {
                    setStroke(spinnerVec, 2, resolveAlias(appearance, 'icon', outline));
                    bindSpacing(spinnerVec, 'strokeWeight', 'border-width-thick');
                  }
                }
              } else {
                // Normal state: single icon instance
                if (defaultIconComp) {
                  const iconInst = makeInstance(defaultIconComp, comp);
                  iconInst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
                  bindSpacing(iconInst, 'width', iconSizeToken);
                  bindSpacing(iconInst, 'height', iconSizeToken);
                  clearFill(iconInst);
                  const vecChild = findVectorChild(iconInst);
                  if (vecChild) {
                    setStroke(vecChild, 2, resolveIconAlias(appearance, outline, state));
                    bindSpacing(vecChild, 'strokeWeight', 'border-width-thick');
                  }
                  iconSwapNodes.push(iconInst);
                }
              }

              components.push(comp);
            }
          }
        }
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'IconButton');
    const totalWidth = SIZES.length * SIZE_BLOCK_WIDTH + 40;
    const totalHeight = APPEARANCES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // INSTANCE_SWAP property for icon
    if (defaultIconComp) {
      const iconSwapPropId = addProperty(set, 'Icon', 'INSTANCE_SWAP', defaultIconComp.id);

      for (const node of iconSwapNodes) {
        setReference(node, 'mainComponent', iconSwapPropId);
      }
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
