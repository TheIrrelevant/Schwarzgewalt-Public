/**
 * @file Tag component-set script generator for Tier 0
 * @module engine/step4/tier0/tag-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — migrate to use_figma script generator
 *
 * Type (simple/removable) x Appearance (default/rounded) x Tone (8) x State (3) = 96 variants.
 * No fill — transparent bg, border per tone. Text/icon color fixed (color-dark).
 * Properties: Label (TEXT), Show Leading (BOOLEAN), Icon (INSTANCE_SWAP).
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import tagTokensJson from '../../../../../Library/Component Tokens/Tier-0/tag-tokens.json'

const tagTokens = tagTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(tagTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thin')
  tokens.add('border-width-thick')
  // Spacing tokens referenced by sizes[].spacingToken
  for (const size of Object.values(tagTokens.sizes)) {
    if (size.spacingToken) tokens.add(size.spacingToken as string)
  }
  return [...tokens]
}

export function generateTagScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(tagTokens)};
    const TONES = ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'accent', 'inverse'];
    const TAG_TYPES = ['simple', 'removable'];
    const APPEARANCES = ['default', 'rounded'];
    const STATES = ['default', 'hover', 'focused'];
    const COLS = 8;
    const COL_WIDTH = 160;
    const ROW_HEIGHT = 50;
    const GROUP_GAP = 30;
    const SIZE_SPEC = tokenData.sizes['md'];

    function resolveBorderAlias(tone) {
      const key = 'tag/' + tone + '/border';
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function resolveStateBorderAlias(state) {
      if (state === 'default') return null;
      const key = 'tag/state/' + state + '/border';
      return tokenData.aliases[key] ? key : null;
    }

    // Resolve Lucide icons
    const LEADING_ICONS = ['tag', 'hash', 'bookmark', 'label'];
    const REMOVE_ICONS = ['x', 'close', 'x-circle'];
    let leadingIconComp = null;
    let removeIconComp = null;
    for (const name of LEADING_ICONS) {
      leadingIconComp = findComponent(name);
      if (leadingIconComp) break;
    }
    for (const name of REMOVE_ICONS) {
      removeIconComp = findComponent(name);
      if (removeIconComp) break;
    }

    const components = [];

    for (let tti = 0; tti < TAG_TYPES.length; tti++) {
      const tagType = TAG_TYPES[tti];
      for (let api = 0; api < APPEARANCES.length; api++) {
        const appearance = APPEARANCES[api];
        const shapeSpec = tokenData.shapes[appearance];

        for (let toni = 0; toni < TONES.length; toni++) {
          const tone = TONES[toni];
          for (let sti = 0; sti < STATES.length; sti++) {
            const state = STATES[sti];

            const groupRow = tti * APPEARANCES.length + api;
            const row = groupRow * STATES.length + sti;
            const x = toni * COL_WIDTH;
            const y = row * ROW_HEIGHT + groupRow * GROUP_GAP;

            const comp = makeComponent({
              name: 'Type=' + tagType + ', Appearance=' + appearance + ', Tone=' + tone + ', State=' + state,
              width: 100,
              height: 32,
              layoutMode: 'HORIZONTAL',
              itemSpacing: SIZE_SPEC.gap || 4,
              paddingTop: SIZE_SPEC.paddingY || 4,
              paddingRight: SIZE_SPEC.paddingX || 8,
              paddingBottom: SIZE_SPEC.paddingY || 4,
              paddingLeft: SIZE_SPEC.paddingX || 8,
              hugH: true,
              hugV: true,
              primaryAxisAlignItems: 'CENTER',
              counterAxisAlignItems: 'CENTER',
              noFill: true,
            });
            comp.x = x;
            comp.y = y;

            // Corner radius
            if (shapeSpec && shapeSpec.radius !== undefined) {
              comp.cornerRadius = shapeSpec.radius;
            }

            // Border — tone-based or state-based
            const borderToken = resolveStateBorderAlias(state) || resolveBorderAlias(tone);
            setStroke(comp, 1, borderToken);
            bindSpacing(comp, 'strokeWeight', 'border-width-thin');

            // Focus ring on focused state
            if (state === 'focused') {
              const focusRingKey = 'tag/state/focused/focus-ring';
              if (tokenData.aliases[focusRingKey]) {
                comp.strokeAlign = 'OUTSIDE';
                comp.strokeWeight = 2;
                bindStroke(comp, focusRingKey);
                bindSpacing(comp, 'strokeWeight', 'border-width-thick');
              }
            }

            // Bind padding/gap to spacing token
            if (SIZE_SPEC.spacingToken) {
              bindSpacing(comp, 'paddingTop', SIZE_SPEC.spacingToken);
              bindSpacing(comp, 'paddingRight', SIZE_SPEC.spacingToken);
              bindSpacing(comp, 'paddingBottom', SIZE_SPEC.spacingToken);
              bindSpacing(comp, 'paddingLeft', SIZE_SPEC.spacingToken);
              bindSpacing(comp, 'itemSpacing', SIZE_SPEC.spacingToken);
            }

            // --- Slot: LeadingIcon (visible=false by default) ---
            let iconNode = null;
            let iconVecChild = null;
            if (leadingIconComp) {
              iconNode = makeInstance(leadingIconComp, comp);
              clearFill(iconNode);
              iconVecChild = findVectorChild(iconNode);
            } else {
              iconNode = makeFrame({
                parent: comp,
                name: 'LeadingIcon',
                width: SIZE_SPEC.iconSize || 16,
                height: SIZE_SPEC.iconSize || 16,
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
              text: tone,
              style: SIZE_SPEC.textStyle || 'B3 Regular',
            });
            const textKey = 'tag/text';
            if (tokenData.aliases[textKey]) {
              labelNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
              bindFill(labelNode, textKey);
            }

            // --- Slot: RemoveButton (only for removable type) ---
            let removeNode = null;
            let removeVecChild = null;
            if (tagType === 'removable') {
              if (removeIconComp) {
                removeNode = makeInstance(removeIconComp, comp);
                clearFill(removeNode);
                removeVecChild = findVectorChild(removeNode);
              } else {
                removeNode = await makeText({
                  parent: comp,
                  name: 'RemoveButton',
                  text: String.fromCharCode(215),
                  style: SIZE_SPEC.textStyle || 'B3 Regular',
                });
              }
            }

            // --- Component properties ---
            const labelPropId = addProperty(comp, 'Label', 'TEXT', tone);
            setReference(labelNode, 'characters', labelPropId);

            const showLeadingPropId = addProperty(comp, 'Show Leading', 'BOOLEAN', false);
            setReference(iconNode, 'visible', showLeadingPropId);

            if (leadingIconComp) {
              const iconSwapPropId = addProperty(comp, 'Icon', 'INSTANCE_SWAP', leadingIconComp.id);
              setReference(iconNode, 'mainComponent', iconSwapPropId);
            }

            // Bind icon stroke — icons are stroke-only
            const iconKey = 'tag/icon';
            if (iconVecChild && tokenData.aliases[iconKey]) {
              setStroke(iconVecChild, 2, iconKey);
              bindSpacing(iconVecChild, 'strokeWeight', 'border-width-thick');
            }
            if (removeVecChild && tokenData.aliases[iconKey]) {
              setStroke(removeVecChild, 2, iconKey);
              bindSpacing(removeVecChild, 'strokeWeight', 'border-width-thick');
            }

            components.push(comp);
          }
        }
      }
    }

    const set = combineVariants(components, 'Tag');
    const totalRows = TAG_TYPES.length * APPEARANCES.length * STATES.length;
    const totalWidth = COLS * COL_WIDTH + 40;
    const totalHeight = totalRows * ROW_HEIGHT + (TAG_TYPES.length * APPEARANCES.length - 1) * GROUP_GAP + 40;
    set.resize(totalWidth, totalHeight);

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
