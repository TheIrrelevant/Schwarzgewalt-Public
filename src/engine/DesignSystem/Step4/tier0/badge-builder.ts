/**
 * @file Badge component-set script generator for Tier 0
 * @module engine/step4/tier0/badge-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — migrate to use_figma script generator
 *
 * Type (lozenge/badge) x Tone (9) x Size = variant count.
 * Properties: Label (TEXT), LeadingIcon (BOOLEAN), TrailingMetric (BOOLEAN),
 * MetricValue (TEXT), Icon (INSTANCE_SWAP).
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import badgeTokensJson from '../../../../../Library/Component Tokens/Tier-0/badge-tokens.json'

const badgeTokens = badgeTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(badgeTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thick')
  // Spacing tokens referenced by sizes[].spacingToken
  for (const size of Object.values(badgeTokens.sizes)) {
    if (size.spacingToken) tokens.add(size.spacingToken as string)
  }
  return [...tokens]
}

export function generateBadgeScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(badgeTokens)};
    const BASE_TONES = ['unlimited', 'max-value', 'discovery', 'warning', 'danger', 'success', 'inverse', 'info', 'neutral'];
    const BADGE_TYPES = ['lozenge', 'badge'];
    const SIZES = Object.keys(tokenData.sizes);
    const COLS = 9;
    const COL_WIDTH = 160;
    const ROW_HEIGHT = 60;
    const SIZE_GROUP_GAP = 40;

    function resolveAlias(tone, property) {
      const key = 'badge/' + tone + '/subtle/' + property;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function toneLabel(tone) {
      return tone;
    }

    function defaultMetric(tone) {
      if (tone === 'danger') return '0.3';
      if (tone === 'success') return '0.8';
      if (tone === 'neutral') return '44';
      return '12';
    }

    function defaultBadgeCount(tone) {
      if (tone === 'danger') return '3';
      if (tone === 'success') return '8';
      if (tone === 'unlimited') return '99+';
      if (tone === 'max-value') return '999+';
      if (tone === 'neutral') return '44';
      return '12';
    }

    // Resolve Lucide icon for LeadingIcon slot
    const PREFERRED_ICONS = ['image', 'check', 'check-circle', 'tag', 'link-2'];
    let iconComp = null;
    for (const name of PREFERRED_ICONS) {
      iconComp = findComponent(name);
      if (iconComp) break;
    }

    const components = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];

      for (let ti = 0; ti < BADGE_TYPES.length; ti++) {
        const badgeType = BADGE_TYPES[ti];
        const isBadge = badgeType === 'badge';
        const shapeSpec = tokenData.shapes[badgeType];

        for (let toni = 0; toni < BASE_TONES.length; toni++) {
          const tone = BASE_TONES[toni];
          const label = isBadge ? defaultBadgeCount(tone) : toneLabel(tone);

          const x = toni * COL_WIDTH;
          const y = (si * 2 + ti) * ROW_HEIGHT + si * SIZE_GROUP_GAP;

          const comp = makeComponent({
            name: 'Type=' + badgeType + ', Tone=' + tone + ', Size=' + size,
            width: 100,
            height: 32,
            layoutMode: 'HORIZONTAL',
            itemSpacing: isBadge ? 0 : (sizeSpec.gap || 4),
            paddingTop: isBadge ? Math.max(2, (sizeSpec.paddingY || 4) - 4) : (sizeSpec.paddingY || 4),
            paddingRight: isBadge ? Math.max(4, (sizeSpec.paddingX || 8) - 4) : (sizeSpec.paddingX || 8),
            paddingBottom: isBadge ? Math.max(2, (sizeSpec.paddingY || 4) - 4) : (sizeSpec.paddingY || 4),
            paddingLeft: isBadge ? Math.max(4, (sizeSpec.paddingX || 8) - 4) : (sizeSpec.paddingX || 8),
            hugH: true,
            hugV: true,
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            noFill: true,
          });
          comp.x = x;
          comp.y = y;

          // Shape + fill
          if (shapeSpec && shapeSpec.radius !== undefined) {
            comp.cornerRadius = shapeSpec.radius;
          }
          comp.fills = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
          bindFill(comp, resolveAlias(tone, 'fill'));

          // Bind padding/gap to spacing token
          if (sizeSpec.spacingToken) {
            bindSpacing(comp, 'paddingTop', sizeSpec.spacingToken);
            bindSpacing(comp, 'paddingRight', sizeSpec.spacingToken);
            bindSpacing(comp, 'paddingBottom', sizeSpec.spacingToken);
            bindSpacing(comp, 'paddingLeft', sizeSpec.spacingToken);
            bindSpacing(comp, 'itemSpacing', sizeSpec.spacingToken);
          }

          // --- Slot: LeadingIcon (visible=false by default) ---
          let iconNode = null;
          let iconVecChild = null;
          if (iconComp) {
            iconNode = makeInstance(iconComp, comp);
            clearFill(iconNode);
            iconVecChild = findVectorChild(iconNode);
          } else {
            iconNode = makeFrame({
              parent: comp,
              name: 'LeadingIcon',
              width: sizeSpec.iconSize || 16,
              height: sizeSpec.iconSize || 16,
              layoutMode: 'HORIZONTAL',
              primaryAxisAlignItems: 'CENTER',
              counterAxisAlignItems: 'CENTER',
              noFill: true,
            });
          }

          // --- Slot: Label ---
          const labelNode = await makeText({
            parent: comp,
            name: 'Label',
            text: label,
            style: sizeSpec.textStyle || 'B3 Regular',
          });
          labelNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(labelNode, resolveAlias(tone, 'text'));

          // --- Slot: TrailingMetric (visible=false by default) ---
          const metricValue = isBadge ? '12' : (defaultMetric(tone) || '12');
          const metricNode = await makeText({
            parent: comp,
            name: 'TrailingMetric',
            text: metricValue,
            style: sizeSpec.textStyle || 'B3 Regular',
          });
          metricNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(metricNode, resolveAlias(tone, 'text'));

          // --- Component properties ---
          const labelPropId = addProperty(comp, 'Label', 'TEXT', label);
          setReference(labelNode, 'characters', labelPropId);

          const leadingIconPropId = addProperty(comp, 'LeadingIcon', 'BOOLEAN', false);
          setReference(iconNode, 'visible', leadingIconPropId);

          const trailingMetricPropId = addProperty(comp, 'TrailingMetric', 'BOOLEAN', false);
          setReference(metricNode, 'visible', trailingMetricPropId);

          const metricTextPropId = addProperty(comp, 'MetricValue', 'TEXT', metricValue);
          setReference(metricNode, 'characters', metricTextPropId);

          if (iconComp) {
            const iconSwapPropId = addProperty(comp, 'Icon', 'INSTANCE_SWAP', iconComp.id);
            setReference(iconNode, 'mainComponent', iconSwapPropId);
          }

          // Bind icon stroke color + weight using pre-resolved vector child
          if (iconVecChild) {
            setStroke(iconVecChild, 2, resolveAlias(tone, 'text'));
            bindSpacing(iconVecChild, 'strokeWeight', 'border-width-thick');
          }

          components.push(comp);
        }
      }
    }

    const set = combineVariants(components, 'Badge');
    const totalWidth = COLS * COL_WIDTH + 40;
    const totalHeight = SIZES.length * 2 * ROW_HEIGHT + (SIZES.length - 1) * SIZE_GROUP_GAP + 40;
    set.resize(totalWidth, totalHeight);

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
