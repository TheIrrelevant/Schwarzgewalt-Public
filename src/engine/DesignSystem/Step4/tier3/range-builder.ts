/**
 * @file Range component-set script generator for Tier 3
 * @module engine/step4/tier3/range-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-3/range-tokens.json.
 * Track (background rail) + fill (value segment) + thumb (draggable handle).
 * Size (sm/md/lg) x State (default/hover/active/focused/disabled) = 15 variants.
 * Show Fill bound via BOOLEAN component property.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import rangeTokensJson from '../../../../../Library/Component Tokens/Tier-3/range-tokens.json'

const rangeTokens = rangeTokensJson as unknown as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(rangeTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thick')
  tokens.add('corner-full')
  return [...tokens]
}

export function generateRangeScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(rangeTokens)};
    const SIZES = ${JSON.stringify(Object.keys(rangeTokens.sizes))};
    const STATES = ['default', 'hover', 'active', 'focused', 'disabled'];
    const COL_WIDTH = 340;
    const ROW_HEIGHT = 80;
    const FULL_RADIUS = 999;

    function resolveTrackFill(state) {
      if (state === 'hover') return 'range/track/hover/fill';
      if (state === 'disabled') return 'range/track/disabled/fill';
      return 'range/track/fill';
    }

    function resolveFillColor(state) {
      if (state === 'hover') return 'range/fill/hover';
      if (state === 'active') return 'range/fill/active';
      if (state === 'disabled') return 'range/fill/disabled';
      return 'range/fill/default';
    }

    function resolveThumbFill(state) {
      if (state === 'hover') return 'range/thumb/hover/fill';
      if (state === 'active') return 'range/thumb/active/fill';
      if (state === 'focused') return 'range/thumb/focused/fill';
      if (state === 'disabled') return 'range/thumb/disabled/fill';
      return 'range/thumb/fill';
    }

    const components = [];
    const fillNodes = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];
      const trackHeight = sizeSpec.trackHeight;
      const trackWidth = sizeSpec.trackWidth;
      const thumbSize = sizeSpec.thumbSize;
      const fillPercent = sizeSpec.fillWidthPercent;
      const fillWidth = Math.round((trackWidth * fillPercent) / 100);
      const rootHeight = Math.max(trackHeight, thumbSize);

      for (let sti = 0; sti < STATES.length; sti++) {
        const state = STATES[sti];

        const x = sti * COL_WIDTH;
        const y = si * ROW_HEIGHT;

        // Root component — NONE layout for absolute positioning
        const comp = makeComponent({
          name: 'Size=' + size + ', State=' + state,
          width: trackWidth,
          height: rootHeight,
          noFill: true,
        });
        comp.x = x;
        comp.y = y;
        comp.clipsContent = false;

        // Track (background rail)
        const trackOffsetY = Math.max(0, Math.round((thumbSize - trackHeight) / 2));
        const track = makeFrame({
          parent: comp,
          name: 'Track',
          width: trackWidth,
          height: trackHeight,
          noFill: false,
        });
        track.x = 0;
        track.y = trackOffsetY;
        track.cornerRadius = FULL_RADIUS;
        track.clipsContent = true;
        track.fills = [{ type: 'SOLID', color: { r: 0.8, g: 0.8, b: 0.8 } }];
        bindFill(track, resolveTrackFill(state));

        // Fill (value indicator inside track)
        const fill = makeFrame({
          parent: track,
          name: 'Fill',
          width: fillWidth,
          height: trackHeight,
          noFill: false,
        });
        fill.x = 0;
        fill.y = 0;
        fill.cornerRadius = FULL_RADIUS;
        fill.fills = [{ type: 'SOLID', color: { r: 0.2, g: 0.4, b: 0.9 } }];
        bindFill(fill, resolveFillColor(state));
        fillNodes.push(fill);

        // Thumb (draggable handle)
        const thumbX = Math.max(0, fillWidth - Math.round(thumbSize / 2));
        const thumbY = Math.max(0, Math.round((rootHeight - thumbSize) / 2));
        const thumb = makeFrame({
          parent: comp,
          name: 'Thumb',
          width: thumbSize,
          height: thumbSize,
          noFill: false,
        });
        thumb.x = thumbX;
        thumb.y = thumbY;
        thumb.cornerRadius = FULL_RADIUS;
        thumb.fills = [{ type: 'SOLID', color: { r: 0.1, g: 0.1, b: 0.1 } }];
        bindFill(thumb, resolveThumbFill(state));

        // Focus ring on thumb for focused state
        if (state === 'focused') {
          const focusRingKey = 'range/thumb/focused/focus-ring';
          if (tokenData.aliases[focusRingKey]) {
            setStroke(thumb, 2, focusRingKey);
            thumb.strokeAlign = 'OUTSIDE';
            bindSpacing(thumb, 'strokeWeight', 'border-width-thick');
          }
        }

        components.push(comp);
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Range');
    const totalWidth = STATES.length * COL_WIDTH + 40;
    const totalHeight = SIZES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // Component properties
    const showFillPropId = addProperty(set, 'Show Fill', 'BOOLEAN', true);

    // Bind fill node visibility to Show Fill property
    for (const node of fillNodes) {
      setReference(node, 'visible', showFillPropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
