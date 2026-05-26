/**
 * @file Button component-set script generator for Tier 1
 * @module engine/step4/tier1/button-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Size (sm/md/lg) x Appearance (7) x Outline (false/true) x State (default/hover/active/focused/disabled/loading) = 252 variants.
 * Loading state shows only a spinner. Normal states have leading icon + label + trailing icon.
 * Properties: Label (TEXT), Show Leading Icon (BOOLEAN), Show Trailing Icon (BOOLEAN),
 *             Leading Icon (INSTANCE_SWAP), Trailing Icon (INSTANCE_SWAP).
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import buttonTokensJson from '../../../../../Library/Component Tokens/Tier-1/button-tokens.json'

const buttonTokens = buttonTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(buttonTokens.aliases)) {
    tokens.add(key)
  }
  // Spacing tokens from sizes
  for (const size of Object.values(buttonTokens.sizes)) {
    const s = size as Record<string, unknown>
    if (s.paddingYToken) tokens.add(s.paddingYToken as string)
    if (s.paddingXToken) tokens.add(s.paddingXToken as string)
    if (s.gapToken) tokens.add(s.gapToken as string)
    if (s.cornerRadiusToken) tokens.add(s.cornerRadiusToken as string)
    if (s.spacingToken) tokens.add(s.spacingToken as string)
  }
  tokens.add('border-width-thin')
  tokens.add('border-width-thick')
  return [...tokens]
}

export function generateButtonScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(buttonTokens)};
    const SIZES = ['sm', 'md', 'lg'];
    const APPEARANCES = ['default', 'primary', 'danger', 'warning', 'info', 'success', 'subtle'];
    const OUTLINES = [false, true];
    const STATES = ['default', 'hover', 'active', 'focused', 'disabled', 'loading'];
    const COL_WIDTH = 200;
    const ROW_HEIGHT = 60;

    function resolveAliasKey(appearance, slot, outline) {
      return outline
        ? 'button/' + appearance + '/outline/' + slot
        : 'button/' + appearance + '/' + slot;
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

    function resolveTextAlias(appearance, outline, state) {
      if (state === 'disabled') return tryResolveAlias(appearance, 'disabled/text', outline) || resolveAlias(appearance, 'text', outline);
      return resolveAlias(appearance, 'text', outline);
    }

    function resolveIconAlias(appearance, outline, state) {
      if (state === 'disabled') return tryResolveAlias(appearance, 'disabled/text', outline) || resolveAlias(appearance, 'icon', outline);
      return resolveAlias(appearance, 'icon', outline);
    }

    function resolveBorderAlias(appearance, outline, state) {
      if (state === 'disabled') return tryResolveAlias(appearance, 'disabled/border', outline) || resolveAlias(appearance, 'border', outline);
      return resolveAlias(appearance, 'border', outline);
    }

    // Resolve icons
    const ICON_NAMES = ['chevron-right', 'arrow-right', 'plus', 'star'];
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

    const COLS_PER_OUTLINE = STATES.length;
    const SIZE_BLOCK_WIDTH = (2 * COLS_PER_OUTLINE) * COL_WIDTH + 40;

    const components = [];
    const leadingIconNodes = [];
    const trailingIconNodes = [];
    const leadingSwapNodes = [];
    const trailingSwapNodes = [];
    const labelNodes = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];

      for (let ai = 0; ai < APPEARANCES.length; ai++) {
        const appearance = APPEARANCES[ai];

        for (let oi = 0; oi < OUTLINES.length; oi++) {
          const outline = OUTLINES[oi];

          for (let sti = 0; sti < STATES.length; sti++) {
            const state = STATES[sti];
            const isLoading = state === 'loading';

            const x = si * SIZE_BLOCK_WIDTH + (oi * COLS_PER_OUTLINE + sti) * COL_WIDTH;
            const y = ai * ROW_HEIGHT;

            // Root component
            const comp = makeComponent({
              name: 'Size=' + size + ', Appearance=' + appearance + ', Outline=' + outline + ', State=' + state,
              width: sizeSpec.paddingX * 2 + 60,
              height: sizeSpec.height,
              layoutMode: 'HORIZONTAL',
              itemSpacing: sizeSpec.gap,
              paddingTop: sizeSpec.paddingY,
              paddingRight: sizeSpec.paddingX,
              paddingBottom: sizeSpec.paddingY,
              paddingLeft: sizeSpec.paddingX,
              primaryAxisAlignItems: 'CENTER',
              counterAxisAlignItems: 'CENTER',
              hugH: true,
              hugV: true,
              noFill: true,
            });
            comp.x = x;
            comp.y = y;

            // Corner radius
            comp.cornerRadius = sizeSpec.cornerRadius;
            if (sizeSpec.cornerRadiusToken) {
              bindCornerRadius(comp, sizeSpec.cornerRadiusToken);
            }

            // Bind padding + gap tokens
            if (sizeSpec.paddingYToken) {
              bindSpacing(comp, 'paddingTop', sizeSpec.paddingYToken);
              bindSpacing(comp, 'paddingBottom', sizeSpec.paddingYToken);
            }
            if (sizeSpec.paddingXToken) {
              bindSpacing(comp, 'paddingLeft', sizeSpec.paddingXToken);
              bindSpacing(comp, 'paddingRight', sizeSpec.paddingXToken);
            }
            if (sizeSpec.gapToken) {
              bindSpacing(comp, 'itemSpacing', sizeSpec.gapToken);
            }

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
              const focusKey = tokenData.aliases['button/state/focused/focus-ring']
                ? 'button/state/focused/focus-ring'
                : null;
              setStroke(comp, 2, focusKey || resolveBorderAlias(appearance, outline, state));
              bindSpacing(comp, 'strokeWeight', 'border-width-thick');
              comp.strokeAlign = 'OUTSIDE';
            }

            if (isLoading) {
              // Loading state: spinner only
              if (spinnerIconComp) {
                const spinnerInst = makeInstance(spinnerIconComp, comp);
                spinnerInst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
                clearFill(spinnerInst);
                const spinnerVec = findVectorChild(spinnerInst);
                if (spinnerVec) {
                  setStroke(spinnerVec, 2, resolveAlias(appearance, 'icon', outline));
                  bindSpacing(spinnerVec, 'strokeWeight', 'border-width-thick');
                }
              }
            } else {
              // Normal state: leading icon + label + trailing icon

              // Leading Icon
              const leadingFrame = makeFrame({
                parent: comp,
                name: 'Leading Icon',
                width: sizeSpec.iconSize,
                height: sizeSpec.iconSize,
                layoutMode: 'HORIZONTAL',
                primaryAxisAlignItems: 'CENTER',
                counterAxisAlignItems: 'CENTER',
                noFill: true,
              });
              // Keep FIXED sizing for icon frame
              leadingFrame.primaryAxisSizingMode = 'FIXED';
              leadingFrame.counterAxisSizingMode = 'FIXED';
              leadingFrame.resize(sizeSpec.iconSize, sizeSpec.iconSize);

              if (defaultIconComp) {
                const iconInst = makeInstance(defaultIconComp, leadingFrame);
                iconInst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
                clearFill(iconInst);
                const vecChild = findVectorChild(iconInst);
                if (vecChild) {
                  setStroke(vecChild, 2, resolveIconAlias(appearance, outline, state));
                  bindSpacing(vecChild, 'strokeWeight', 'border-width-thick');
                }
                leadingSwapNodes.push(iconInst);
              }
              leadingIconNodes.push(leadingFrame);

              // Label
              const labelNode = await makeText({
                parent: comp,
                name: 'Label',
                text: 'Button',
                style: sizeSpec.textStyle || 'B3 Regular',
              });
              labelNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
              bindFill(labelNode, resolveTextAlias(appearance, outline, state));
              labelNodes.push(labelNode);

              // Trailing Icon
              const trailingFrame = makeFrame({
                parent: comp,
                name: 'Trailing Icon',
                width: sizeSpec.iconSize,
                height: sizeSpec.iconSize,
                layoutMode: 'HORIZONTAL',
                primaryAxisAlignItems: 'CENTER',
                counterAxisAlignItems: 'CENTER',
                noFill: true,
              });
              trailingFrame.primaryAxisSizingMode = 'FIXED';
              trailingFrame.counterAxisSizingMode = 'FIXED';
              trailingFrame.resize(sizeSpec.iconSize, sizeSpec.iconSize);

              if (defaultIconComp) {
                const iconInst = makeInstance(defaultIconComp, trailingFrame);
                iconInst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
                clearFill(iconInst);
                const vecChild = findVectorChild(iconInst);
                if (vecChild) {
                  setStroke(vecChild, 2, resolveIconAlias(appearance, outline, state));
                  bindSpacing(vecChild, 'strokeWeight', 'border-width-thick');
                }
                trailingSwapNodes.push(iconInst);
              }
              trailingIconNodes.push(trailingFrame);
            }

            components.push(comp);
          }
        }
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Button');
    const totalWidth = SIZES.length * SIZE_BLOCK_WIDTH + 40;
    const totalHeight = APPEARANCES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // Component properties at SET level
    const labelPropId = addProperty(set, 'Label', 'TEXT', 'Button');
    const showLeadingPropId = addProperty(set, 'Show Leading Icon', 'BOOLEAN', true);
    const showTrailingPropId = addProperty(set, 'Show Trailing Icon', 'BOOLEAN', true);

    // INSTANCE_SWAP properties for icon selection
    if (defaultIconComp) {
      const leadingSwapPropId = addProperty(set, 'Leading Icon', 'INSTANCE_SWAP', defaultIconComp.id);
      const trailingSwapPropId = addProperty(set, 'Trailing Icon', 'INSTANCE_SWAP', defaultIconComp.id);

      for (const node of leadingSwapNodes) {
        setReference(node, 'mainComponent', leadingSwapPropId);
      }
      for (const node of trailingSwapNodes) {
        setReference(node, 'mainComponent', trailingSwapPropId);
      }
    }

    // Bind property references
    for (const node of labelNodes) {
      setReference(node, 'characters', labelPropId);
    }
    for (const node of leadingIconNodes) {
      setReference(node, 'visible', showLeadingPropId);
    }
    for (const node of trailingIconNodes) {
      setReference(node, 'visible', showTrailingPropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
