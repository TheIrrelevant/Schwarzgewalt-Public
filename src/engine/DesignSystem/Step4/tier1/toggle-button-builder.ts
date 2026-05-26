/**
 * @file ToggleButton component-set script generator for Tier 1
 * @module engine/step4/tier1/toggle-button-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * 5 appearances x 3 sizes x 5 states = 75 variants.
 * Content modes via BOOLEAN properties (Show Label, Show Icon).
 * INSTANCE_SWAP for icon selection.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import toggleButtonTokensJson from '../../../../../Library/Component Tokens/Tier-1/toggle-button-tokens.json'

const toggleButtonTokens = toggleButtonTokensJson as unknown as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(toggleButtonTokens.aliases)) {
    tokens.add(key)
  }
  for (const size of Object.values(toggleButtonTokens.sizes)) {
    const s = size as Record<string, unknown>
    if (s.paddingYToken) tokens.add(s.paddingYToken as string)
    if (s.paddingXToken) tokens.add(s.paddingXToken as string)
    if (s.gapToken) tokens.add(s.gapToken as string)
    if (s.cornerRadiusToken) tokens.add(s.cornerRadiusToken as string)
    if (s.iconSizeToken) tokens.add(s.iconSizeToken as string)
    if (s.iconStrokeWeightToken) tokens.add(s.iconStrokeWeightToken as string)
  }
  tokens.add('border-width-thin')
  tokens.add('border-width-thick')
  tokens.add('space-4')
  return [...tokens]
}

export function generateToggleButtonScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(toggleButtonTokens)};
    const APPEARANCES = ['primary', 'secondary', 'accent', 'outline', 'subtle'];
    const SIZES = ['sm', 'md', 'lg'];
    const STATES = ['default', 'hover', 'focused', 'disabled', 'selected'];
    const COL_WIDTH = 200;
    const ROW_HEIGHT = 60;

    function resolveAlias(slot) {
      const key = 'toggle-button/' + slot;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function tryResolveAlias(slot) {
      const key = 'toggle-button/' + slot;
      return tokenData.aliases[key] ? key : null;
    }

    function resolveFillAlias(appearance, state) {
      if (state === 'disabled') return resolveAlias(appearance + '/disabled/fill');
      if (state === 'hover') return resolveAlias(appearance + '/hover/fill');
      if (state === 'selected') return resolveAlias(appearance + '/selected/fill');
      if (state === 'focused') return tryResolveAlias(appearance + '/focused/fill') || resolveAlias(appearance + '/fill');
      return resolveAlias(appearance + '/fill');
    }

    function resolveTextAlias(appearance, state) {
      if (state === 'disabled') return resolveAlias(appearance + '/disabled/text');
      if (state === 'selected') return resolveAlias(appearance + '/selected/text');
      return resolveAlias(appearance + '/text');
    }

    function resolveIconAlias(appearance, state) {
      if (state === 'disabled') return resolveAlias(appearance + '/disabled/text');
      if (state === 'selected') return resolveAlias(appearance + '/selected/icon');
      return resolveAlias(appearance + '/icon');
    }

    function resolveBorderAlias(appearance, state) {
      if (state === 'disabled') return resolveAlias(appearance + '/disabled/border');
      if (state === 'selected') return resolveAlias(appearance + '/selected/border');
      return resolveAlias(appearance + '/border');
    }

    // Resolve icon
    const ICON_NAMES = ['star', 'heart', 'bookmark', 'pin', 'check'];
    let defaultIconComp = null;
    for (const name of ICON_NAMES) {
      defaultIconComp = findComponent(name);
      if (defaultIconComp) break;
    }

    const components = [];
    const labelNodes = [];
    const iconFrameNodes = [];
    const iconSwapNodes = [];

    for (let ai = 0; ai < APPEARANCES.length; ai++) {
      const appearance = APPEARANCES[ai];

      for (let si = 0; si < SIZES.length; si++) {
        const size = SIZES[si];
        const sizeSpec = tokenData.sizes[size];

        for (let sti = 0; sti < STATES.length; sti++) {
          const state = STATES[sti];

          const x = sti * COL_WIDTH;
          const y = (ai * SIZES.length + si) * ROW_HEIGHT;

          // Root component — HUG x HUG
          const comp = makeComponent({
            name: 'Appearance=' + appearance + ', Size=' + size + ', State=' + state,
            width: 120,
            height: sizeSpec.height,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            paddingTop: sizeSpec.paddingY,
            paddingRight: sizeSpec.paddingX,
            paddingBottom: sizeSpec.paddingY,
            paddingLeft: sizeSpec.paddingX,
            itemSpacing: sizeSpec.gap,
            hugH: true,
            hugV: true,
            noFill: true,
          });
          comp.x = x;
          comp.y = y;
          comp.clipsContent = false;

          // Bind padding, gap, corner radius tokens
          bindSpacing(comp, 'paddingTop', sizeSpec.paddingYToken);
          bindSpacing(comp, 'paddingBottom', sizeSpec.paddingYToken);
          bindSpacing(comp, 'paddingLeft', sizeSpec.paddingXToken);
          bindSpacing(comp, 'paddingRight', sizeSpec.paddingXToken);
          bindSpacing(comp, 'itemSpacing', sizeSpec.gapToken);
          comp.cornerRadius = sizeSpec.cornerRadius;
          bindCornerRadius(comp, sizeSpec.cornerRadiusToken);

          // Fill
          comp.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
          bindFill(comp, resolveFillAlias(appearance, state));

          // Focus ring — only on focused state
          if (state === 'focused') {
            const focusKey = tokenData.aliases['toggle-button/state/focused/focus-ring']
              ? 'toggle-button/state/focused/focus-ring'
              : null;
            setStroke(comp, 2, focusKey);
            bindSpacing(comp, 'strokeWeight', 'border-width-thick');
            comp.strokeAlign = 'OUTSIDE';
          }

          // Icon frame
          const iconFrame = makeFrame({
            parent: comp,
            name: 'Icon',
            width: sizeSpec.iconSize,
            height: sizeSpec.iconSize,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            noFill: true,
          });
          iconFrame.primaryAxisSizingMode = 'FIXED';
          iconFrame.counterAxisSizingMode = 'FIXED';
          iconFrame.resize(sizeSpec.iconSize, sizeSpec.iconSize);
          bindSpacing(iconFrame, 'width', sizeSpec.iconSizeToken);
          bindSpacing(iconFrame, 'height', sizeSpec.iconSizeToken);
          iconFrameNodes.push(iconFrame);

          if (defaultIconComp) {
            const iconInst = makeInstance(defaultIconComp, iconFrame);
            iconInst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
            bindSpacing(iconInst, 'width', sizeSpec.iconSizeToken);
            bindSpacing(iconInst, 'height', sizeSpec.iconSizeToken);
            clearFill(iconInst);
            const vecChild = findVectorChild(iconInst);
            if (vecChild) {
              setStroke(vecChild, 2, resolveIconAlias(appearance, state));
              bindSpacing(vecChild, 'strokeWeight', sizeSpec.iconStrokeWeightToken);
            }
            iconSwapNodes.push(iconInst);
          }

          // Label text
          const labelNode = await makeText({
            parent: comp,
            name: 'Label',
            text: 'Toggle',
            style: sizeSpec.textStyle || 'B3 Regular',
          });
          labelNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(labelNode, resolveTextAlias(appearance, state));
          labelNodes.push(labelNode);

          components.push(comp);
        }
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'ToggleButton');

    // Component properties
    const labelPropId = addProperty(set, 'Label', 'TEXT', 'Toggle');
    const showLabelPropId = addProperty(set, 'Show Label', 'BOOLEAN', true);
    const showIconPropId = addProperty(set, 'Show Icon', 'BOOLEAN', false);

    if (defaultIconComp) {
      const iconSwapPropId = addProperty(set, 'Icon', 'INSTANCE_SWAP', defaultIconComp.id);
      for (const node of iconSwapNodes) {
        setReference(node, 'mainComponent', iconSwapPropId);
      }
    }

    // Bind property references
    for (const node of labelNodes) {
      setReference(node, 'characters', labelPropId);
      setReference(node, 'visible', showLabelPropId);
    }
    for (const node of iconFrameNodes) {
      setReference(node, 'visible', showIconPropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
