/**
 * @file Switch component-set script generator for Tier 1
 * @module engine/step4/tier1/switch-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Checked (on/off) x Size (sm/md/lg) x State (default/hover/active/focused/disabled) = 30 variants.
 * Track + thumb, no icons. Optional label via TEXT + BOOLEAN component properties.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import switchTokensJson from '../../../../../Library/Component Tokens/Tier-1/switch-tokens.json'

const switchTokens = switchTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(switchTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thick')
  tokens.add('space-1')
  tokens.add('space-2')
  tokens.add('space-3')
  tokens.add('space-4')
  tokens.add('space-6')
  tokens.add('corner-full')
  return [...tokens]
}

export function generateSwitchScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(switchTokens)};
    const CHECKED_VALUES = ['on', 'off'];
    const SIZES = ['sm', 'md'];
    const STATES = ['default', 'hover', 'active', 'focused', 'disabled'];
    const COL_WIDTH = 120;
    const ROW_HEIGHT = 60;

    function resolveAlias(slot) {
      const key = 'switch/' + slot;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function resolveTrackFillAlias(checked, state) {
      if (state === 'disabled') return resolveAlias('track/disabled/fill');
      if (state === 'hover') return resolveAlias('track/' + checked + '/hover/fill');
      if (state === 'active') return resolveAlias('track/' + checked + '/active/fill');
      return resolveAlias('track/' + checked + '/fill');
    }

    function resolveThumbFillAlias(state) {
      if (state === 'disabled') return resolveAlias('thumb/disabled/fill');
      return resolveAlias('thumb/fill');
    }

    function resolveLabelTextAlias(state) {
      if (state === 'disabled') return resolveAlias('label/disabled/text');
      return resolveAlias('label/text');
    }

    const components = [];
    const labelNodes = [];

    for (let ci = 0; ci < CHECKED_VALUES.length; ci++) {
      const checked = CHECKED_VALUES[ci];

      for (let si = 0; si < SIZES.length; si++) {
        const size = SIZES[si];
        const sizeSpec = tokenData.sizes[size];
        const trackW = sizeSpec.trackWidth;
        const trackH = sizeSpec.trackHeight;
        const thumbSize = sizeSpec.thumbSize;
        const thumbOffset = sizeSpec.thumbOffset;

        for (let sti = 0; sti < STATES.length; sti++) {
          const state = STATES[sti];

          const x = sti * COL_WIDTH;
          const y = (ci * SIZES.length + si) * ROW_HEIGHT;

          // Root component — horizontal layout: track + label, HUG x HUG
          const comp = makeComponent({
            name: 'Checked=' + checked + ', Size=' + size + ', State=' + state,
            width: trackW + 80,
            height: trackH,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            itemSpacing: sizeSpec.gap,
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
            const focusKey = tokenData.aliases['switch/track/focused/focus-ring']
              ? 'switch/track/focused/focus-ring'
              : null;
            setStroke(comp, 2, focusKey);
            bindSpacing(comp, 'strokeWeight', 'border-width-thick');
            comp.cornerRadius = Math.round(trackH / 2) + 2;
            bindCornerRadius(comp, 'corner-full');
          }

          // Track frame — NONE layout for absolute thumb positioning
          const track = makeFrame({
            parent: comp,
            name: 'Track',
            width: trackW,
            height: trackH,
            noFill: true,
          });
          track.primaryAxisSizingMode = 'FIXED';
          track.counterAxisSizingMode = 'FIXED';
          track.resize(trackW, trackH);

          // Track pill shape
          track.cornerRadius = 999;
          bindCornerRadius(track, 'corner-full');

          // Bind track size to spacing tokens
          if (sizeSpec.trackWidthToken) {
            bindSpacing(track, 'width', sizeSpec.trackWidthToken);
          }
          if (sizeSpec.trackHeightToken) {
            bindSpacing(track, 'height', sizeSpec.trackHeightToken);
          }

          // Track fill
          track.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
          bindFill(track, resolveTrackFillAlias(checked, state));

          // Thumb — circle inside track, absolute positioned
          const thumbX = checked === 'on'
            ? trackW - thumbSize - thumbOffset
            : thumbOffset;
          const thumbY = thumbOffset;

          const thumb = makeFrame({
            parent: track,
            name: 'Thumb',
            width: thumbSize,
            height: thumbSize,
            noFill: true,
          });
          thumb.x = thumbX;
          thumb.y = thumbY;
          thumb.resize(thumbSize, thumbSize);

          // Thumb circle shape
          thumb.cornerRadius = 999;
          bindCornerRadius(thumb, 'corner-full');

          // Bind thumb size to spacing tokens
          if (sizeSpec.thumbSizeToken) {
            bindSpacing(thumb, 'width', sizeSpec.thumbSizeToken);
            bindSpacing(thumb, 'height', sizeSpec.thumbSizeToken);
          }

          // Thumb fill
          thumb.fills = [{ type: 'SOLID', color: { r: 0.2, g: 0.2, b: 0.2 } }];
          bindFill(thumb, resolveThumbFillAlias(state));

          // Label text
          const labelNode = await makeText({
            parent: comp,
            name: 'Label',
            text: 'Switch',
            style: sizeSpec.textStyle || 'B3 Regular',
          });
          labelNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(labelNode, resolveLabelTextAlias(state));
          labelNodes.push(labelNode);

          components.push(comp);
        }
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Switch');
    const totalWidth = STATES.length * COL_WIDTH + 40;
    const totalHeight = CHECKED_VALUES.length * SIZES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // Component properties
    const labelPropId = addProperty(set, 'Label', 'TEXT', 'Switch');
    const showLabelPropId = addProperty(set, 'Show Label', 'BOOLEAN', false);

    // Bind property references
    for (const node of labelNodes) {
      setReference(node, 'characters', labelPropId);
      setReference(node, 'visible', showLabelPropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
