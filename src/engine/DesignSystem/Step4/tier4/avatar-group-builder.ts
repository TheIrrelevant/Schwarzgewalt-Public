/**
 * @file AvatarGroup component-set script generator for Tier 4
 * @module engine/step4/tier4/avatar-group-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/avatar-group-tokens.json.
 * Composite: resolves Avatar component set, creates instances.
 * 2 appearance (stack/grid) x 2 overflow (hidden/visible) = 4 variants.
 * Stack uses negative overlap (-8px), grid uses space-2 gap.
 * MoreIndicator: neutral-300 fill, neutral-900 text, corner-full.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import avatarGroupTokensJson from '../../../../../Library/Component Tokens/Tier-4/avatar-group-tokens.json'

const avatarGroupTokens = avatarGroupTokensJson as unknown as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(avatarGroupTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('space-2')
  tokens.add('space-4')
  tokens.add('corner-full')
  return [...tokens]
}

export function generateAvatarGroupScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const APPEARANCES = ['stack', 'grid'];
    const OVERFLOW_VALUES = ['hidden', 'visible'];
    const AVATAR_COUNT = 4;
    const AVATAR_SIZE = 32;
    const MORE_SIZE = 32;
    const STACK_OVERLAP = -8;
    const GRID_GAP = 8;
    const COL_WIDTH = 300;
    const ROW_HEIGHT = 100;
    const TEXT_STYLE_NAME = 'B3 Regular';

    // Phase 0: Resolve Avatar component set
    const avatarSet = findComponentSet('Avatar');
    let avatarVariant = null;
    if (avatarSet) {
      // Find md/circle variant or first available
      for (const child of avatarSet.children) {
        if (child.type === 'COMPONENT') {
          const name = child.name || '';
          if (name.includes('Size=md') && name.includes('Shape=circle')) {
            avatarVariant = child;
            break;
          }
        }
      }
      if (!avatarVariant && avatarSet.children.length > 0) {
        avatarVariant = avatarSet.children[0];
      }
    }

    const components = [];

    for (let ai = 0; ai < APPEARANCES.length; ai++) {
      const appearance = APPEARANCES[ai];
      const isStack = appearance === 'stack';

      for (let oi = 0; oi < OVERFLOW_VALUES.length; oi++) {
        const overflow = OVERFLOW_VALUES[oi];
        const showMore = overflow === 'visible';
        const x = oi * COL_WIDTH;
        const y = ai * ROW_HEIGHT;

        // Root component — HUG sizing, horizontal layout
        const comp = makeComponent({
          name: 'Appearance=' + appearance + ', Overflow=' + overflow,
          layoutMode: 'HORIZONTAL',
          hugH: true,
          hugV: true,
          width: 200,
          height: AVATAR_SIZE,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: isStack ? STACK_OVERLAP : GRID_GAP,
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          noFill: true,
        });
        comp.x = x;
        comp.y = y;
        comp.clipsContent = false;

        // Bind grid gap to space-2 token (only for grid appearance)
        if (!isStack) {
          bindSpacing(comp, 'itemSpacing', 'space-2');
        }

        // Create Avatar instances (or placeholder circles)
        for (let i = 0; i < AVATAR_COUNT; i++) {
          if (avatarVariant) {
            const inst = makeInstance(avatarVariant, comp);
            inst.name = 'Avatar' + (i + 1);
          } else {
            // Fallback: placeholder circle
            const placeholder = makeFrame({
              parent: comp,
              name: 'Avatar' + (i + 1),
              width: AVATAR_SIZE,
              height: AVATAR_SIZE,
            });
            placeholder.cornerRadius = 999;
            placeholder.fills = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
            placeholder.layoutSizingHorizontal = 'FIXED';
            placeholder.layoutSizingVertical = 'FIXED';
          }
        }

        // MoreIndicator — circle with neutral fill + "+N" text
        const more = makeFrame({
          parent: comp,
          name: 'MoreIndicator',
          width: MORE_SIZE,
          height: MORE_SIZE,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          itemSpacing: 0,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
        });
        more.cornerRadius = 999;
        more.fills = [{ type: 'SOLID', color: { r: 0.8, g: 0.8, b: 0.8 } }];
        more.layoutSizingHorizontal = 'FIXED';
        more.layoutSizingVertical = 'FIXED';
        more.clipsContent = true;
        bindFill(more, 'avatar-group/more/fill');
        bindCornerRadius(more, 'corner-full');

        // "+3" text inside more indicator
        const textInfo = getStyleInfo(TEXT_STYLE_NAME);
        await figma.loadFontAsync(textInfo.fontName);
        const moreText = figma.createText();
        moreText.name = 'Count';
        more.appendChild(moreText);
        moreText.textStyleId = textInfo.id;
        moreText.characters = '+3';
        moreText.fills = [{ type: 'SOLID', color: { r: 0.1, g: 0.1, b: 0.1 } }];
        bindFill(moreText, 'avatar-group/more/text');
        _n++;

        // Hide MoreIndicator for overflow=hidden
        if (!showMore) {
          more.visible = false;
        }

        components.push(comp);
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'AvatarGroup');

    // GRID layout with space-4 token binding
    applyGrid(set, 2, 32);
    set.layoutSizingHorizontal = 'HUG';
    set.layoutSizingVertical = 'HUG';
    bindSpacing(set, 'paddingTop', 'space-4');
    bindSpacing(set, 'paddingRight', 'space-4');
    bindSpacing(set, 'paddingBottom', 'space-4');
    bindSpacing(set, 'paddingLeft', 'space-4');
    bindSpacing(set, 'itemSpacing', 'space-4');
    bindSpacing(set, 'counterAxisSpacing', 'space-4');

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
