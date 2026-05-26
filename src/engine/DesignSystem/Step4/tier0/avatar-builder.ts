/**
 * @file Avatar component-set script generator for Tier 0
 * @module engine/step4/tier0/avatar-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — migrate to use_figma script generator
 *
 * Shape (circle/square) x Size x Status (online/busy/focused/offline).
 * Properties: Initials (TEXT), Show Image (BOOLEAN), Show Initials (BOOLEAN), Show Status (BOOLEAN).
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import avatarTokensJson from '../../../../../Library/Component Tokens/Tier-0/avatar-tokens.json'

const avatarTokens = avatarTokensJson as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  // Collect alias KEYS — Step 4 binds alias variables, not system tokens
  for (const key of Object.keys(avatarTokens.aliases)) {
    tokens.add(key)
  }
  // System tokens for spacing/shape bindings
  tokens.add('border-width-thick')
  tokens.add('corner-full')
  // Size tokens: status dot = space-1, media = space-3/space-4/space-6 per size
  tokens.add('space-1')
  tokens.add('space-3')
  tokens.add('space-4')
  tokens.add('space-6')
  if (avatarTokens.shapes) {
    for (const shape of Object.values(avatarTokens.shapes)) {
      if (shape.radiusToken) tokens.add(shape.radiusToken as string)
    }
  }
  return [...tokens]
}

export function generateAvatarScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(avatarTokens)};
    const SHAPES = ['circle', 'square'];
    const STATUSES = ['online', 'busy', 'focused', 'offline'];
    const SIZES = Object.keys(tokenData.sizes);
    const COL_WIDTH = 80;
    const ROW_HEIGHT = 80;
    const SIZE_GROUP_GAP = 40;

    // Media frame size token per avatar size
    const SIZE_TO_MEDIA_TOKEN = { sm: 'space-3', md: 'space-4', lg: 'space-6' };

    // 1x1 grey PNG placeholder
    const GREY_PLACEHOLDER_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGPYsGEDAAQkAhG7+/aHAAAAAElFTkSuQmCC';

    function resolveAlias(property) {
      const key = 'avatar/' + property;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function computeStatusDotPosition(shape, avatarSize, cornerRadius, dotSize) {
      if (shape === 'circle') {
        const r = avatarSize / 2;
        const cx = r + r * Math.cos(Math.PI / 4);
        const cy = r + r * Math.sin(Math.PI / 4);
        return { dotX: Math.round(cx - dotSize / 2), dotY: Math.round(cy - dotSize / 2) };
      }
      const arcCenterX = avatarSize - cornerRadius;
      const arcCenterY = avatarSize - cornerRadius;
      const cx = arcCenterX + cornerRadius * Math.cos(Math.PI / 4);
      const cy = arcCenterY + cornerRadius * Math.sin(Math.PI / 4);
      return { dotX: Math.round(cx - dotSize / 2), dotY: Math.round(cy - dotSize / 2) };
    }

    // Resolve Lucide user icon
    const USER_ICONS = ['user', 'user-round', 'person', 'contact'];
    let userIconComp = null;
    for (const name of USER_ICONS) {
      userIconComp = findComponent(name);
      if (userIconComp) break;
    }

    const components = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];
      const sizeSpec = tokenData.sizes[size];
      const avatarSize = sizeSpec.avatarSize || 32;

      for (let sti = 0; sti < STATUSES.length; sti++) {
        const status = STATUSES[sti];

        for (let shi = 0; shi < SHAPES.length; shi++) {
          const shape = SHAPES[shi];
          const shapeSpec = tokenData.shapes[shape];
          const row = si * STATUSES.length + sti;

          // Root — fixed size, no auto-layout (absolute positioning for status dot)
          const comp = makeComponent({
            name: 'Shape=' + shape + ', Size=' + size + ', Status=' + status,
            width: avatarSize,
            height: avatarSize,
            noFill: true,
          });
          comp.x = shi * COL_WIDTH;
          comp.y = row * ROW_HEIGHT + si * SIZE_GROUP_GAP;

          // Shape + fill
          comp.cornerRadius = shapeSpec.radius;
          comp.fills = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
          bindFill(comp, resolveAlias('fill'));
          if (shapeSpec.radiusToken) {
            bindCornerRadius(comp, shapeSpec.radiusToken);
          }

          // --- Slot: Media (grey image fill + Lucide user icon) ---
          const media = makeFrame({
            parent: comp,
            name: 'Media',
            width: avatarSize,
            height: avatarSize,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            noFill: true,
          });
          media.x = 0;
          media.y = 0;
          // Override HUG sizing to keep full avatar dimensions for centering icon
          media.primaryAxisSizingMode = 'FIXED';
          media.counterAxisSizingMode = 'FIXED';
          media.resize(avatarSize, avatarSize);
          media.cornerRadius = shapeSpec.radius;
          if (shapeSpec.radiusToken) {
            bindCornerRadius(media, shapeSpec.radiusToken);
          }

          // Bind media frame size to spacing token
          const mediaToken = SIZE_TO_MEDIA_TOKEN[size];
          if (mediaToken) {
            bindSpacing(media, 'width', mediaToken);
            bindSpacing(media, 'height', mediaToken);
          }

          // Solid grey placeholder (IMAGE fill requires imageHash from figma.createImage,
          // which needs raw bytes not available in eval context)
          media.fills = [{ type: 'SOLID', color: { r: 0.69, g: 0.69, b: 0.69 } }];

          // Lucide user icon inside media
          let mediaIconVecChild = null;
          if (userIconComp) {
            const iconInst = makeInstance(userIconComp, media);
            clearFill(iconInst);
            mediaIconVecChild = findVectorChild(iconInst);
          }

          // --- Slot: Initials wrapper ---
          const initialsWrapper = makeFrame({
            parent: comp,
            name: 'InitialsWrapper',
            width: avatarSize,
            height: avatarSize,
            layoutMode: 'VERTICAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            noFill: true,
          });
          initialsWrapper.x = 0;
          initialsWrapper.y = 0;
          // Override HUG sizing (set by makeFrame when layoutMode given) to keep full avatar dimensions
          initialsWrapper.primaryAxisSizingMode = 'FIXED';
          initialsWrapper.counterAxisSizingMode = 'FIXED';
          initialsWrapper.resize(avatarSize, avatarSize);

          const initialsNode = await makeText({
            parent: initialsWrapper,
            name: 'Initials',
            text: 'AZ',
            style: sizeSpec.textStyle || 'B3 Regular',
          });
          initialsNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(initialsNode, resolveAlias('text'));

          // --- Slot: Status dot ---
          const dotSize = sizeSpec.statusDotSize || 8;
          const pos = computeStatusDotPosition(shape, avatarSize, shapeSpec.radius, dotSize);
          const statusDot = makeFrame({
            parent: comp,
            name: 'Status',
            width: dotSize,
            height: dotSize,
          });
          statusDot.x = pos.dotX;
          statusDot.y = pos.dotY;
          statusDot.cornerRadius = 999;
          // Bind status dot size to space-1
          bindSpacing(statusDot, 'width', 'space-1');
          bindSpacing(statusDot, 'height', 'space-1');
          statusDot.fills = [{ type: 'SOLID', color: { r: 0.3, g: 0.8, b: 0.3 } }];
          bindFill(statusDot, resolveAlias('status/' + status));
          bindCornerRadius(statusDot, 'corner-full');

          // --- Component properties ---
          const initialsPropId = addProperty(comp, 'Initials', 'TEXT', 'AZ');
          setReference(initialsNode, 'characters', initialsPropId);

          const showImagePropId = addProperty(comp, 'Show Image', 'BOOLEAN', true);
          setReference(media, 'visible', showImagePropId);

          const showInitialsPropId = addProperty(comp, 'Show Initials', 'BOOLEAN', false);
          setReference(initialsWrapper, 'visible', showInitialsPropId);

          const showStatusPropId = addProperty(comp, 'Show Status', 'BOOLEAN', false);
          setReference(statusDot, 'visible', showStatusPropId);

          // Bind icon stroke after all children set
          if (mediaIconVecChild) {
            setStroke(mediaIconVecChild, 2, resolveAlias('text'));
            bindSpacing(mediaIconVecChild, 'strokeWeight', 'border-width-thick');
          }

          components.push(comp);
        }
      }
    }

    const set = combineVariants(components, 'Avatar');
    const totalRows = SIZES.length * STATUSES.length;
    const totalWidth = SHAPES.length * COL_WIDTH + 40;
    const totalHeight = totalRows * ROW_HEIGHT + (SIZES.length - 1) * SIZE_GROUP_GAP + 40;
    set.resize(totalWidth, totalHeight);

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
