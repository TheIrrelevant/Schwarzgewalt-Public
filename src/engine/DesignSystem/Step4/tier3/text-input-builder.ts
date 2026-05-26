/**
 * @file TextInput component-set script generator for Tier 3
 * @module engine/step4/tier3/text-input-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-3/text-input-tokens.json.
 * Root frame (horizontal auto-layout): leading icon + input text + trailing icon.
 * Size (sm/md/lg/hug/fill) x Appearance (standard/subtle/none) x State (default/hover/focused/invalid/disabled/readonly) x Monospaced (false/true) = 180 variants.
 * Show Leading, Show Trailing, Placeholder bound via BOOLEAN/TEXT component properties.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import textInputTokensJson from '../../../../../Library/Component Tokens/Tier-3/text-input-tokens.json'

const textInputTokens = textInputTokensJson as unknown as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(textInputTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thin')
  tokens.add('border-width-thick')
  // Per-size spacing, icon, corner tokens
  for (const sizeSpec of Object.values(textInputTokens.sizes)) {
    const s = sizeSpec as Record<string, unknown>
    if (s.paddingYToken) tokens.add(s.paddingYToken as string)
    if (s.paddingXToken) tokens.add(s.paddingXToken as string)
    if (s.gapToken) tokens.add(s.gapToken as string)
    if (s.iconSizeToken) tokens.add(s.iconSizeToken as string)
    if (s.cornerRadiusToken) tokens.add(s.cornerRadiusToken as string)
  }
  return [...tokens]
}

export function generateTextInputScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(textInputTokens)};
    const SIZES = ['sm', 'md', 'lg', 'hug', 'fill'];
    const APPEARANCES = ['standard', 'subtle', 'none'];
    const STATES = ['default', 'hover', 'focused', 'invalid', 'disabled', 'readonly'];
    const MONOSPACED = ['false', 'true'];
    const COL_WIDTH = 320;
    const ROW_HEIGHT = 60;

    const SIZE_SPECS = tokenData.sizes;

    function resolveAlias(slot) {
      const key = 'text-input/' + slot;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function resolveFieldFillAlias(appearance, state) {
      return resolveAlias(appearance + '/field/' + state + '/fill');
    }

    function resolveFieldBorderAlias(appearance, state) {
      return resolveAlias(appearance + '/field/' + state + '/border');
    }

    function resolveValueTextAlias(state) {
      if (state === 'invalid') return resolveAlias('value/invalid/text');
      if (state === 'disabled') return resolveAlias('value/disabled/text');
      return resolveAlias('value/text');
    }

    function resolveAdornmentFillAlias(state) {
      if (state === 'invalid') return resolveAlias('adornment/invalid/fill');
      if (state === 'disabled') return resolveAlias('adornment/disabled/fill');
      return resolveAlias('adornment/fill');
    }

    // Resolve Lucide icon components
    const leadingIconComp = findComponent('search') || findComponent('mail') || findComponent('user');
    const trailingIconComp = findComponent('x') || findComponent('eye') || findComponent('chevron-down');

    const components = [];
    const valueNodes = [];
    const leadingWrapperNodes = [];
    const trailingWrapperNodes = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = SIZE_SPECS[size];

      for (let ai = 0; ai < APPEARANCES.length; ai++) {
        const appearance = APPEARANCES[ai];

        for (let sti = 0; sti < STATES.length; sti++) {
          const state = STATES[sti];

          for (let mi = 0; mi < MONOSPACED.length; mi++) {
            const monospaced = MONOSPACED[mi];

            const x = sti * COL_WIDTH;
            const y = ((si * APPEARANCES.length + ai) * MONOSPACED.length + mi) * ROW_HEIGHT;

            // Root component — horizontal: leading + value + trailing
            const comp = makeComponent({
              name: 'Size=' + size + ', Appearance=' + appearance + ', State=' + state + ', Monospaced=' + monospaced,
              width: sizeSpec.width,
              height: sizeSpec.height,
              layoutMode: 'HORIZONTAL',
              primaryAxisAlignItems: 'CENTER',
              counterAxisAlignItems: 'CENTER',
              itemSpacing: sizeSpec.gap,
              paddingLeft: sizeSpec.paddingX,
              paddingRight: sizeSpec.paddingX,
              paddingTop: sizeSpec.paddingY,
              paddingBottom: sizeSpec.paddingY,
            });
            comp.x = x;
            comp.y = y;
            comp.clipsContent = false;

            // Layout sizing — HUG is safe on standalone components,
            // FILL only works inside auto-layout parents (skip on page-level components)
            if (sizeSpec.layoutSizingHorizontal === 'HUG') {
              comp.layoutSizingHorizontal = 'HUG';
            }

            // Corner radius — bound to per-size token
            comp.cornerRadius = sizeSpec.radius;
            bindCornerRadius(comp, sizeSpec.cornerRadiusToken);

            // Bind padding and gap to per-size tokens
            bindSpacing(comp, 'paddingTop', sizeSpec.paddingYToken);
            bindSpacing(comp, 'paddingBottom', sizeSpec.paddingYToken);
            bindSpacing(comp, 'paddingLeft', sizeSpec.paddingXToken);
            bindSpacing(comp, 'paddingRight', sizeSpec.paddingXToken);
            bindSpacing(comp, 'itemSpacing', sizeSpec.gapToken);

            // Field fill
            const fillSystemToken = tokenData.aliases['text-input/' + appearance + '/field/' + state + '/fill'];
            if (fillSystemToken === 'transparent') {
              comp.fills = [];
            } else {
              comp.fills = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
              bindFill(comp, resolveFieldFillAlias(appearance, state));
            }

            // Field border
            const borderSystemToken = tokenData.aliases['text-input/' + appearance + '/field/' + state + '/border'];
            if (borderSystemToken !== 'transparent') {
              const strokeWeight = state === 'invalid' ? 2 : 1;
              setStroke(comp, strokeWeight);
              bindStroke(comp, resolveFieldBorderAlias(appearance, state));
              bindSpacing(comp, 'strokeWeight', state === 'invalid' ? 'border-width-thick' : 'border-width-thin');
            }

            // Focus ring on focused state
            if (state === 'focused') {
              const focusRingKey = 'text-input/' + appearance + '/field/focused/focus-ring';
              if (tokenData.aliases[focusRingKey]) {
                setStroke(comp, 2, focusRingKey);
                bindSpacing(comp, 'strokeWeight', 'border-width-thick');
              }
            }

            // Leading icon wrapper
            const leadingWrapper = makeFrame({
              parent: comp,
              name: 'Leading',
              width: sizeSpec.iconSize,
              height: sizeSpec.iconSize,
              noFill: true,
            });
            leadingWrapper.primaryAxisSizingMode = 'FIXED';
            leadingWrapper.counterAxisSizingMode = 'FIXED';
            leadingWrapper.resize(sizeSpec.iconSize, sizeSpec.iconSize);
            leadingWrapper.clipsContent = false;
            bindSpacing(leadingWrapper, 'width', sizeSpec.iconSizeToken);
            bindSpacing(leadingWrapper, 'height', sizeSpec.iconSizeToken);

            if (leadingIconComp) {
              const inst = makeInstance(leadingIconComp, leadingWrapper);
              inst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
              bindSpacing(inst, 'width', sizeSpec.iconSizeToken);
              bindSpacing(inst, 'height', sizeSpec.iconSizeToken);
              const vec = findVectorChild(inst);
              const target = vec || inst;
              target.strokes = [{ type: 'SOLID', color: { r: 0.4, g: 0.4, b: 0.4 } }];
              target.strokeWeight = 2;
              bindStroke(target, resolveAdornmentFillAlias(state));
              bindSpacing(target, 'strokeWeight', 'border-width-thick');
            }
            leadingWrapperNodes.push(leadingWrapper);

            // Value text — FILL horizontal sizing
            const activeTextStyle = monospaced === 'true' ? sizeSpec.monoTextStyle : sizeSpec.textStyle;
            const valueNode = await makeText({
              parent: comp,
              name: 'Value',
              text: 'Text',
              style: activeTextStyle,
              fillH: true,
            });
            valueNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
            bindFill(valueNode, resolveValueTextAlias(state));
            valueNodes.push(valueNode);

            // Trailing icon wrapper
            const trailingWrapper = makeFrame({
              parent: comp,
              name: 'Trailing',
              width: sizeSpec.iconSize,
              height: sizeSpec.iconSize,
              noFill: true,
            });
            trailingWrapper.primaryAxisSizingMode = 'FIXED';
            trailingWrapper.counterAxisSizingMode = 'FIXED';
            trailingWrapper.resize(sizeSpec.iconSize, sizeSpec.iconSize);
            trailingWrapper.clipsContent = false;
            bindSpacing(trailingWrapper, 'width', sizeSpec.iconSizeToken);
            bindSpacing(trailingWrapper, 'height', sizeSpec.iconSizeToken);

            if (trailingIconComp) {
              const inst = makeInstance(trailingIconComp, trailingWrapper);
              inst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
              bindSpacing(inst, 'width', sizeSpec.iconSizeToken);
              bindSpacing(inst, 'height', sizeSpec.iconSizeToken);
              const vec = findVectorChild(inst);
              const target = vec || inst;
              target.strokes = [{ type: 'SOLID', color: { r: 0.4, g: 0.4, b: 0.4 } }];
              target.strokeWeight = 2;
              bindStroke(target, resolveAdornmentFillAlias(state));
              bindSpacing(target, 'strokeWeight', 'border-width-thick');
            }
            trailingWrapperNodes.push(trailingWrapper);

            components.push(comp);
          }
        }
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'TextInput');
    const totalWidth = STATES.length * COL_WIDTH + 40;
    const totalHeight = SIZES.length * APPEARANCES.length * MONOSPACED.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // Component properties
    const valuePropId = addProperty(set, 'Value', 'TEXT', 'Text');
    const placeholderPropId = addProperty(set, 'Placeholder', 'TEXT', 'Enter text...');
    const showLeadingPropId = addProperty(set, 'Show Leading', 'BOOLEAN', false);
    const showTrailingPropId = addProperty(set, 'Show Trailing', 'BOOLEAN', false);

    // Bind property references — value text
    for (const node of valueNodes) {
      setReference(node, 'characters', valuePropId);
    }

    // Bind property references — leading icon visibility
    for (const node of leadingWrapperNodes) {
      setReference(node, 'visible', showLeadingPropId);
    }

    // Bind property references — trailing icon visibility
    for (const node of trailingWrapperNodes) {
      setReference(node, 'visible', showTrailingPropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
