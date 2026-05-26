/**
 * @file Checkbox component-set script generator for Tier 2
 * @module engine/step4/tier2/checkbox-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-2/checkbox-tokens.json.
 * Checkbox box + Lucide icon (check/minus) + optional label + optional required asterisk.
 * Size (sm/md/lg) x Checked (unchecked/checked/indeterminate) x State (default/hover/active/focused/disabled/invalid) = 54 variants.
 * Label and Required bound via TEXT + BOOLEAN component properties.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import checkboxTokensJson from '../../../../../Library/Component Tokens/Tier-2/checkbox-tokens.json'

const checkboxTokens = checkboxTokensJson as unknown as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(checkboxTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thick')
  tokens.add('space-1')
  tokens.add('space-2')
  tokens.add('icon-sm')
  tokens.add('icon-md')
  tokens.add('icon-lg')
  tokens.add('corner-sm')
  tokens.add('corner-md')
  tokens.add('corner-lg')
  return [...tokens]
}

export function generateCheckboxScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(checkboxTokens)};
    const SIZES = ['sm', 'md', 'lg'];
    const CHECKED_VALUES = ['unchecked', 'checked', 'indeterminate'];
    const STATES = ['default', 'hover', 'active', 'focused', 'disabled', 'invalid'];
    const COL_WIDTH = 160;
    const ROW_HEIGHT = 60;
    const ICON_SIZE_TOKEN = { sm: 'icon-sm', md: 'icon-md', lg: 'icon-lg' };
    const CORNER_TOKEN = { sm: 'corner-sm', md: 'corner-md', lg: 'corner-lg' };

    function resolveAlias(slot) {
      const key = 'checkbox/' + slot;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function resolveBoxFillAlias(checked, state) {
      if (checked === 'unchecked') {
        if (state === 'disabled') return resolveAlias('box/disabled/fill');
        if (state === 'invalid') return resolveAlias('box/invalid/fill');
        if (state === 'hover') return resolveAlias('box/hover/fill');
        if (state === 'active') return resolveAlias('box/active/fill');
        if (state === 'focused') return resolveAlias('box/focused/fill');
        return resolveAlias('box/default/fill');
      }
      if (state === 'disabled') return resolveAlias('box/' + checked + '/disabled/fill');
      if (state === 'hover') return resolveAlias('box/' + checked + '/hover/fill');
      if (state === 'active') return resolveAlias('box/' + checked + '/active/fill');
      if (state === 'focused') return resolveAlias('box/' + checked + '/focused/fill');
      return resolveAlias('box/' + checked + '/fill');
    }

    function resolveBoxBorderAlias(checked, state) {
      if (checked === 'unchecked') {
        if (state === 'disabled') return resolveAlias('box/disabled/border');
        if (state === 'invalid') return resolveAlias('box/invalid/border');
        if (state === 'hover') return resolveAlias('box/hover/border');
        if (state === 'active') return resolveAlias('box/active/border');
        if (state === 'focused') return resolveAlias('box/focused/border');
        return resolveAlias('box/default/border');
      }
      if (state === 'disabled') return resolveAlias('box/' + checked + '/disabled/border');
      if (state === 'hover') return resolveAlias('box/' + checked + '/hover/border');
      if (state === 'active') return resolveAlias('box/' + checked + '/active/border');
      if (state === 'focused') return resolveAlias('box/' + checked + '/focused/border');
      return resolveAlias('box/' + checked + '/border');
    }

    function resolveMarkFillAlias(state) {
      if (state === 'disabled') return resolveAlias('mark/disabled/fill');
      return resolveAlias('mark/fill');
    }

    function resolveLabelTextAlias(state) {
      if (state === 'disabled') return resolveAlias('label/disabled/text');
      return resolveAlias('label/text');
    }

    // Resolve Lucide icon components (check + minus)
    const checkComp = findComponent('check');
    const minusComp = findComponent('minus');

    const components = [];
    const labelNodes = [];
    const requiredNodes = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];
      const boxSize = sizeSpec.boxSize;
      const iconSize = sizeSpec.iconSize;
      const boxRadius = sizeSpec.boxRadius;
      const gap = sizeSpec.gap;

      for (let ci = 0; ci < CHECKED_VALUES.length; ci++) {
        const checked = CHECKED_VALUES[ci];

        for (let sti = 0; sti < STATES.length; sti++) {
          const state = STATES[sti];

          const x = sti * COL_WIDTH;
          const y = (si * CHECKED_VALUES.length + ci) * ROW_HEIGHT;

          // Root component — horizontal: box + label + asterisk, HUG x HUG
          const comp = makeComponent({
            name: 'Size=' + size + ', Checked=' + checked + ', State=' + state,
            width: 120,
            height: boxSize,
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
            const focusKey = tokenData.aliases['checkbox/box/focused/focus-ring']
              ? 'checkbox/box/focused/focus-ring'
              : null;
            setStroke(comp, 2, focusKey);
            bindSpacing(comp, 'strokeWeight', 'border-width-thick');
            comp.cornerRadius = boxRadius + 2;
          }

          // Checkbox box frame — center icon, fixed size
          const box = makeFrame({
            parent: comp,
            name: 'Box',
            width: boxSize,
            height: boxSize,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            itemSpacing: 0,
          });
          box.primaryAxisSizingMode = 'FIXED';
          box.counterAxisSizingMode = 'FIXED';
          box.resize(boxSize, boxSize);
          box.cornerRadius = boxRadius;
          bindCornerRadius(box, CORNER_TOKEN[size]);
          box.clipsContent = false;

          // Box size — bound to space-2 token
          bindSpacing(box, 'width', 'space-2');
          bindSpacing(box, 'height', 'space-2');

          // Box fill — bound to token
          box.fills = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
          bindFill(box, resolveBoxFillAlias(checked, state));

          // Box border — bound to token
          setStroke(box, 2, resolveBoxBorderAlias(checked, state));
          bindSpacing(box, 'strokeWeight', 'border-width-thick');

          // Mark icon (only for checked/indeterminate)
          if (checked !== 'unchecked') {
            const sourceComp = checked === 'checked' ? checkComp : minusComp;
            if (sourceComp) {
              const iconInst = makeInstance(sourceComp, box);
              iconInst.resize(iconSize, iconSize);
              // Bind icon size to token
              bindSpacing(iconInst, 'width', ICON_SIZE_TOKEN[size]);
              bindSpacing(iconInst, 'height', ICON_SIZE_TOKEN[size]);

              // Resolve vector child BEFORE combineVariants — IDs go stale after
              const vecChild = findVectorChild(iconInst);
              const target = vecChild || iconInst;

              // Mark stroke color bound to mark fill token (icons are stroke-only)
              target.strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
              target.strokeWeight = 2;
              bindStroke(target, resolveMarkFillAlias(state));
              bindSpacing(target, 'strokeWeight', 'border-width-thick');
            }
          }

          // Label text
          const labelNode = await makeText({
            parent: comp,
            name: 'Label',
            text: 'Checkbox',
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
          const requiredToken = tokenData.aliases['checkbox/required/text']
            ? 'checkbox/required/text'
            : null;
          if (requiredToken) bindFill(requiredNode, requiredToken);
          requiredNodes.push(requiredNode);

          components.push(comp);
        }
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Checkbox');
    const totalWidth = STATES.length * COL_WIDTH + 40;
    const totalHeight = SIZES.length * CHECKED_VALUES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // Component properties
    const labelPropId = addProperty(set, 'Label', 'TEXT', 'Checkbox');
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
