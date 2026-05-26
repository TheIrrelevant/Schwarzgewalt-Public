/**
 * @file ProgressBar component-set script generator for Tier 0
 * @module engine/step4/tier0/progress-bar-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — migrate to use_figma script generator
 *
 * Track (background bar) + value indicator (filled segment) + optional label.
 * Appearance (default/success/error) x Size (sm/md/lg) = 9 variants.
 * Properties (Label TEXT, Show Label BOOLEAN) added at component SET level.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import progressBarTokensJson from '../../../../../Library/Component Tokens/Tier-0/progress-bar-tokens.json'

const progressBarTokens = progressBarTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(progressBarTokens.aliases)) {
    tokens.add(key)
  }
  return [...tokens]
}

export function generateProgressBarScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(progressBarTokens)};
    const APPEARANCES = ['default', 'success', 'error'];
    const SIZES = Object.keys(tokenData.sizes);
    const COL_WIDTH = 320;
    const ROW_HEIGHT = 80;
    const TRACK_RADIUS = 999;

    function resolveTrackAlias() {
      const key = 'progress-bar/track/fill';
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function resolveIndicatorAlias(appearance) {
      const key = 'progress-bar/' + appearance + '/indicator/fill';
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    const components = [];
    const labelNodes = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];
      const trackHeight = sizeSpec.trackHeight || 6;
      const trackWidth = sizeSpec.trackWidth || 200;
      const indicatorPercent = sizeSpec.indicatorWidthPercent || 60;
      const indicatorWidth = Math.round((trackWidth * indicatorPercent) / 100);
      const textStyle = sizeSpec.textStyle || 'B3 Regular';

      for (let ai = 0; ai < APPEARANCES.length; ai++) {
        const appearance = APPEARANCES[ai];

        // Root — vertical stack: track on top, label below
        const comp = makeComponent({
          name: 'Size=' + size + ', Appearance=' + appearance,
          width: trackWidth,
          height: trackHeight,
          layoutMode: 'VERTICAL',
          itemSpacing: sizeSpec.gap || 4,
          hugH: true,
          hugV: true,
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
          noFill: true,
        });
        comp.x = ai * COL_WIDTH;
        comp.y = si * ROW_HEIGHT;

        // Track — background bar (full width, pill shape)
        const track = makeFrame({
          parent: comp,
          name: 'Track',
          width: trackWidth,
          height: trackHeight,
        });
        track.clipsContent = true;
        track.cornerRadius = TRACK_RADIUS;
        track.fills = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
        bindFill(track, resolveTrackAlias());

        // Indicator — filled segment inside track
        const indicator = makeFrame({
          parent: track,
          name: 'Indicator',
          width: indicatorWidth,
          height: trackHeight,
        });
        indicator.cornerRadius = TRACK_RADIUS;
        indicator.fills = [{ type: 'SOLID', color: { r: 0.3, g: 0.3, b: 0.9 } }];
        bindFill(indicator, resolveIndicatorAlias(appearance));

        // Label text — optional percentage display
        const label = await makeText({
          parent: comp,
          name: 'Label',
          text: '60%',
          style: textStyle,
        });
        labelNodes.push(label);

        components.push(comp);
      }
    }

    const set = combineVariants(components, 'ProgressBar');

    // Add properties at component SET level
    const labelTextPropId = addProperty(set, 'Label', 'TEXT', '60%');
    const showLabelPropId = addProperty(set, 'Show Label', 'BOOLEAN', false);

    // Bind all label nodes to properties
    for (const label of labelNodes) {
      setReference(label, 'characters', labelTextPropId);
      setReference(label, 'visible', showLabelPropId);
    }

    const totalWidth = APPEARANCES.length * COL_WIDTH + 40;
    const totalHeight = SIZES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
