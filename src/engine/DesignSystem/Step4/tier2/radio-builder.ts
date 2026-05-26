/**
 * @file Radio component-set script generator for Tier 2
 * @module engine/step4/tier2/radio-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-2/radio-tokens.json.
 * Radio circle (frame + full radius) + inner dot (rectangle + full radius) + optional label + optional required asterisk.
 * Size (sm/md/lg) x Checked (unchecked/checked) x State (default/hover/active/focused/disabled/invalid) = 36 variants.
 * Label and Required bound via TEXT + BOOLEAN component properties.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import radioTokensJson from '../../../../../Library/Component Tokens/Tier-2/radio-tokens.json'

const radioTokens = radioTokensJson as unknown as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(radioTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thick')
  tokens.add('space-1')
  tokens.add('space-2')
  tokens.add('corner-full')
  return [...tokens]
}

export function generateRadioScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(radioTokens)};
    const SIZES = ['sm', 'md', 'lg'];
    const CHECKED_VALUES = ['unchecked', 'checked'];
    const STATES = ['default', 'hover', 'active', 'focused', 'disabled', 'invalid'];
    const COL_WIDTH = 160;
    const ROW_HEIGHT = 60;

    function resolveAlias(slot) {
      const key = 'radio/' + slot;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function resolveCircleFillAlias(checked, state) {
      if (checked === 'unchecked') {
        if (state === 'disabled') return resolveAlias('circle/disabled/fill');
        if (state === 'invalid') return resolveAlias('circle/invalid/fill');
        if (state === 'hover') return resolveAlias('circle/hover/fill');
        if (state === 'active') return resolveAlias('circle/active/fill');
        if (state === 'focused') return resolveAlias('circle/focused/fill');
        return resolveAlias('circle/default/fill');
      }
      if (state === 'disabled') return resolveAlias('circle/checked/disabled/fill');
      if (state === 'hover') return resolveAlias('circle/checked/hover/fill');
      if (state === 'active') return resolveAlias('circle/checked/active/fill');
      if (state === 'focused') return resolveAlias('circle/checked/focused/fill');
      return resolveAlias('circle/checked/fill');
    }

    function resolveCircleBorderAlias(checked, state) {
      if (checked === 'unchecked') {
        if (state === 'disabled') return resolveAlias('circle/disabled/border');
        if (state === 'invalid') return resolveAlias('circle/invalid/border');
        if (state === 'hover') return resolveAlias('circle/hover/border');
        if (state === 'active') return resolveAlias('circle/active/border');
        if (state === 'focused') return resolveAlias('circle/focused/border');
        return resolveAlias('circle/default/border');
      }
      if (state === 'disabled') return resolveAlias('circle/checked/disabled/border');
      if (state === 'hover') return resolveAlias('circle/checked/hover/border');
      if (state === 'active') return resolveAlias('circle/checked/active/border');
      if (state === 'focused') return resolveAlias('circle/checked/focused/border');
      return resolveAlias('circle/checked/border');
    }

    function resolveLabelTextAlias(state) {
      if (state === 'disabled') return resolveAlias('label/disabled/text');
      return resolveAlias('label/text');
    }

    const components = [];
    const labelNodes = [];
    const requiredNodes = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];
      const circleSize = sizeSpec.circleSize;
      const dotSize = sizeSpec.dotSize;
      const gap = sizeSpec.gap;

      for (let ci = 0; ci < CHECKED_VALUES.length; ci++) {
        const checked = CHECKED_VALUES[ci];

        for (let sti = 0; sti < STATES.length; sti++) {
          const state = STATES[sti];

          const x = sti * COL_WIDTH;
          const y = (si * CHECKED_VALUES.length + ci) * ROW_HEIGHT;

          // Root component — horizontal: circle + label + asterisk, HUG x HUG
          const comp = makeComponent({
            name: 'Size=' + size + ', Checked=' + checked + ', State=' + state,
            width: 120,
            height: circleSize,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            itemSpacing: gap,
            hugH: true,
            hugV: true,
            noFill: true,
          });
          comp.x = x;
          comp.y = y;
          comp.clipsContent = false;

          // Bind gap to spacing token
          bindSpacing(comp, 'itemSpacing', sizeSpec.spacingToken);

          // Focused state — focus ring on root
          if (state === 'focused') {
            const focusKey = tokenData.aliases['radio/circle/focused/focus-ring']
              ? 'radio/circle/focused/focus-ring'
              : null;
            setStroke(comp, 2, focusKey);
            bindSpacing(comp, 'strokeWeight', 'border-width-thick');
            comp.cornerRadius = 999;
            bindCornerRadius(comp, 'corner-full');
          }

          // Radio circle container — centers dot, fixed size
          const circle = makeFrame({
            parent: comp,
            name: 'Circle',
            width: circleSize,
            height: circleSize,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            itemSpacing: 0,
          });
          circle.primaryAxisSizingMode = 'FIXED';
          circle.counterAxisSizingMode = 'FIXED';
          circle.resize(circleSize, circleSize);
          circle.cornerRadius = 999;
          bindCornerRadius(circle, 'corner-full');
          circle.clipsContent = false;

          // Circle size — bound to token
          bindSpacing(circle, 'width', sizeSpec.circleSizeToken);
          bindSpacing(circle, 'height', sizeSpec.circleSizeToken);

          // Circle fill
          circle.fills = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
          bindFill(circle, resolveCircleFillAlias(checked, state));

          // Circle border
          setStroke(circle, 2, resolveCircleBorderAlias(checked, state));
          bindSpacing(circle, 'strokeWeight', 'border-width-thick');

          // Inner dot (rectangle + full radius = visual ellipse)
          const dot = makeRect({
            parent: circle,
            name: 'Dot',
            width: dotSize,
            height: dotSize,
            cornerRadius: 999,
          });
          bindCornerRadius(dot, 'corner-full');

          // Dot size — bound to token
          bindSpacing(dot, 'width', sizeSpec.dotSizeToken);
          bindSpacing(dot, 'height', sizeSpec.dotSizeToken);

          // Dot fill
          const dotFillAlias = checked === 'checked'
            ? resolveAlias('dot/checked/fill')
            : resolveAlias('dot/fill');
          dot.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
          bindFill(dot, dotFillAlias);

          // Label text
          const labelNode = await makeText({
            parent: comp,
            name: 'Label',
            text: 'Radio',
            style: sizeSpec.textStyle || 'B3 Regular',
          });
          labelNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(labelNode, resolveLabelTextAlias(state));
          labelNodes.push(labelNode);

          // Required asterisk
          const requiredNode = await makeText({
            parent: comp,
            name: 'Required',
            text: '*',
            style: sizeSpec.textStyle || 'B3 Regular',
          });
          requiredNode.fills = [{ type: 'SOLID', color: { r: 0.8, g: 0, b: 0 } }];
          const requiredToken = tokenData.aliases['radio/required/text']
            ? 'radio/required/text'
            : null;
          if (requiredToken) bindFill(requiredNode, requiredToken);
          requiredNodes.push(requiredNode);

          components.push(comp);
        }
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Radio');
    const totalWidth = STATES.length * COL_WIDTH + 40;
    const totalHeight = SIZES.length * CHECKED_VALUES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // Component properties
    const labelPropId = addProperty(set, 'Label', 'TEXT', 'Radio');
    const showLabelPropId = addProperty(set, 'Show Label', 'BOOLEAN', true);
    const requiredPropId = addProperty(set, 'Required', 'BOOLEAN', false);

    // Bind property references — label
    for (const node of labelNodes) {
      setReference(node, 'characters', labelPropId);
      setReference(node, 'visible', showLabelPropId);
    }

    // Bind property references — required asterisk
    for (const node of requiredNodes) {
      setReference(node, 'visible', requiredPropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
