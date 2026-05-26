/**
 * @file Link component-set script generator for Tier 1
 * @module engine/step4/tier1/link-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Appearance (default/subtle/inverse) x State (default/hover/active/focused/visited/disabled) = 18 variants.
 * No size axis — link inherits surrounding text size.
 * Each variant gets an underline text decoration.
 * Properties: Label (TEXT), Show External Icon (BOOLEAN).
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import linkTokensJson from '../../../../../Library/Component Tokens/Tier-1/link-tokens.json'

const linkTokens = linkTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(linkTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thick')
  tokens.add('icon-sm')
  tokens.add('neutral-800')
  return [...tokens]
}

export function generateLinkScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(linkTokens)};
    const APPEARANCES = ['default', 'subtle', 'inverse'];
    const STATES = ['default', 'hover', 'active', 'focused', 'visited', 'disabled'];
    const COL_WIDTH = 160;
    const ROW_HEIGHT = 50;

    function resolveAlias(appearance, slot) {
      const key = 'link/' + appearance + '/' + slot;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function tryResolveAlias(appearance, slot) {
      const key = 'link/' + appearance + '/' + slot;
      return tokenData.aliases[key] ? key : null;
    }

    function resolveTextAlias(appearance, state) {
      if (state === 'hover') return tryResolveAlias(appearance, 'hover/text') || resolveAlias(appearance, 'text');
      if (state === 'active') return tryResolveAlias(appearance, 'active/text') || resolveAlias(appearance, 'text');
      if (state === 'visited') return tryResolveAlias(appearance, 'visited/text') || resolveAlias(appearance, 'text');
      if (state === 'disabled') return tryResolveAlias(appearance, 'disabled/text') || resolveAlias(appearance, 'text');
      return resolveAlias(appearance, 'text');
    }

    function resolveIconAlias(appearance, state) {
      if (state === 'disabled') return tryResolveAlias(appearance, 'disabled/text') || resolveAlias(appearance, 'icon');
      if (state === 'visited') return tryResolveAlias(appearance, 'visited/text') || resolveAlias(appearance, 'icon');
      return resolveAlias(appearance, 'icon');
    }

    // Resolve external icon component
    const ICON_NAMES = ['external-link', 'arrow-up-right', 'link-external', 'open-in-new'];
    let externalIconComp = null;
    for (const name of ICON_NAMES) {
      externalIconComp = findComponent(name);
      if (externalIconComp) break;
    }

    const sizeSpec = tokenData.sizes['md'];
    const components = [];
    const labelNodes = [];
    const externalIconFrames = [];

    for (let ai = 0; ai < APPEARANCES.length; ai++) {
      const appearance = APPEARANCES[ai];

      for (let sti = 0; sti < STATES.length; sti++) {
        const state = STATES[sti];

        const x = sti * COL_WIDTH;
        const y = ai * ROW_HEIGHT;

        // Root component — HUG x HUG, no padding
        const comp = makeComponent({
          name: 'Appearance=' + appearance + ', State=' + state,
          width: 80,
          height: 20,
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

        // Inverse needs dark bg so white text is visible
        if (appearance === 'inverse') {
          comp.fills = [{ type: 'SOLID', color: { r: 0.13, g: 0.13, b: 0.13 } }];
          bindFill(comp, 'neutral-800');
        }

        // Focused state — focus ring stroke
        if (state === 'focused') {
          const focusKey = tokenData.aliases['link/state/focused/focus-ring']
            ? 'link/state/focused/focus-ring'
            : null;
          setStroke(comp, 2, focusKey);
          bindSpacing(comp, 'strokeWeight', 'border-width-thick');
          comp.cornerRadius = 2;
        }

        // Label text
        const labelNode = await makeText({
          parent: comp,
          name: 'Label',
          text: 'Link',
          style: sizeSpec.textStyle || 'B3 Regular',
        });
        labelNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
        bindFill(labelNode, resolveTextAlias(appearance, state));
        labelNode.textDecoration = 'UNDERLINE';
        labelNodes.push(labelNode);

        // External icon frame
        const iconFrame = makeFrame({
          parent: comp,
          name: 'External Icon',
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
        bindSpacing(iconFrame, 'width', 'icon-sm');
        bindSpacing(iconFrame, 'height', 'icon-sm');
        externalIconFrames.push(iconFrame);

        if (externalIconComp) {
          const iconInst = makeInstance(externalIconComp, iconFrame);
          iconInst.resize(sizeSpec.iconSize, sizeSpec.iconSize);
          clearFill(iconInst);
          const vecChild = findVectorChild(iconInst);
          if (vecChild) {
            setStroke(vecChild, 2, resolveIconAlias(appearance, state));
            bindSpacing(vecChild, 'strokeWeight', 'border-width-thick');
          }
        }

        components.push(comp);
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Link');
    const totalWidth = STATES.length * COL_WIDTH + 40;
    const totalHeight = APPEARANCES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // Component properties
    const labelPropId = addProperty(set, 'Label', 'TEXT', 'Link');
    const showExternalIconPropId = addProperty(set, 'Show External Icon', 'BOOLEAN', false);

    // Bind property references
    for (const node of labelNodes) {
      setReference(node, 'characters', labelPropId);
    }
    for (const node of externalIconFrames) {
      setReference(node, 'visible', showExternalIconPropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
