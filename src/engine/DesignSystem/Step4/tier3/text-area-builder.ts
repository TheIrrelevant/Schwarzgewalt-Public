/**
 * @file TextArea component-set script generator for Tier 3
 * @module engine/step4/tier3/text-area-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-3/text-area-tokens.json.
 * Root frame (vertical auto-layout): multiline text area field.
 * Appearance (standard/subtle/none) x State (default/hover/focused/invalid/disabled/readonly) x Monospaced (false/true) = 36 variants.
 * Value and Placeholder bound via TEXT component properties.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import type { ComponentTokenMap } from '../../../../types/component-token-map'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import textAreaTokensJson from '../../../../../Library/Component Tokens/Tier-3/text-area-tokens.json'

const textAreaTokens = textAreaTokensJson as unknown as ComponentTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(textAreaTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('border-width-thin')
  tokens.add('border-width-thick')
  tokens.add('space-1')
  tokens.add('space-2')
  tokens.add('corner-md')
  return [...tokens]
}

export function generateTextAreaScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(textAreaTokens)};
    const APPEARANCES = ['standard', 'subtle', 'none'];
    const STATES = ['default', 'hover', 'focused', 'invalid', 'disabled', 'readonly'];
    const MONOSPACED = ['false', 'true'];
    const COL_WIDTH = 320;
    const ROW_HEIGHT = 120;

    const sizeSpec = tokenData.sizes['default'];

    function resolveAlias(slot) {
      const key = 'text-area/' + slot;
      if (!tokenData.aliases[key]) throw new Error('Missing alias: ' + key);
      return key;
    }

    function resolveFieldFillAlias(appearance, state) {
      return resolveAlias(appearance + '/field/' + state + '/fill');
    }

    function resolveFieldBorderAlias(appearance, state) {
      return resolveAlias(appearance + '/field/' + state + '/border');
    }

    function resolveValueTextAlias(state) {
      if (state === 'invalid') return resolveAlias('value/invalid/text');
      if (state === 'disabled') return resolveAlias('value/disabled/text');
      return resolveAlias('value/text');
    }

    const components = [];
    const valueNodes = [];

    for (let ai = 0; ai < APPEARANCES.length; ai++) {
      const appearance = APPEARANCES[ai];

      for (let sti = 0; sti < STATES.length; sti++) {
        const state = STATES[sti];

        for (let mi = 0; mi < MONOSPACED.length; mi++) {
          const monospaced = MONOSPACED[mi];

          const x = sti * COL_WIDTH;
          const y = (ai * MONOSPACED.length + mi) * ROW_HEIGHT;

          // Root component — vertical auto-layout (multiline text container)
          const comp = makeComponent({
            name: 'Appearance=' + appearance + ', State=' + state + ', Monospaced=' + monospaced,
            width: sizeSpec.width,
            height: sizeSpec.height,
            layoutMode: 'VERTICAL',
            primaryAxisAlignItems: 'MIN',
            counterAxisAlignItems: 'MIN',
            paddingTop: 8,
            paddingBottom: 8,
            paddingLeft: 10,
            paddingRight: 10,
          });
          comp.x = x;
          comp.y = y;
          comp.clipsContent = false;

          // Bind padding to tokens
          bindSpacing(comp, 'paddingTop', 'space-1');
          bindSpacing(comp, 'paddingBottom', 'space-1');
          bindSpacing(comp, 'paddingLeft', 'space-2');
          bindSpacing(comp, 'paddingRight', 'space-2');

          // Corner radius — bound to corner-md
          comp.cornerRadius = sizeSpec.radius;
          bindCornerRadius(comp, 'corner-md');

          // Field fill
          const fillSystemToken = tokenData.aliases['text-area/' + appearance + '/field/' + state + '/fill'];
          if (fillSystemToken === 'transparent') {
            comp.fills = [];
          } else {
            comp.fills = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
            bindFill(comp, resolveFieldFillAlias(appearance, state));
          }

          // Field border
          const borderSystemToken = tokenData.aliases['text-area/' + appearance + '/field/' + state + '/border'];
          if (borderSystemToken !== 'transparent') {
            const strokeWeight = state === 'invalid' ? 2 : 1;
            setStroke(comp, strokeWeight);
            bindStroke(comp, resolveFieldBorderAlias(appearance, state));
            bindSpacing(comp, 'strokeWeight', state === 'invalid' ? 'border-width-thick' : 'border-width-thin');
          }

          // Focus ring on focused state
          if (state === 'focused') {
            const focusRingKey = 'text-area/' + appearance + '/field/focused/focus-ring';
            if (tokenData.aliases[focusRingKey]) {
              setStroke(comp, 2, focusRingKey);
              bindSpacing(comp, 'strokeWeight', 'border-width-thick');
            }
          }

          // Value text — FILL both axes to fill container
          const activeTextStyle = monospaced === 'true' ? sizeSpec.monoTextStyle : sizeSpec.textStyle;
          const valueNode = await makeText({
            parent: comp,
            name: 'Value',
            text: 'Multiline text content\\nthat wraps across lines',
            style: activeTextStyle,
            fillH: true,
            fillV: true,
          });
          valueNode.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(valueNode, resolveValueTextAlias(state));
          valueNodes.push(valueNode);

          components.push(comp);
        }
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'TextArea');
    const totalWidth = STATES.length * COL_WIDTH + 40;
    const totalHeight = APPEARANCES.length * MONOSPACED.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // Component properties
    const valuePropId = addProperty(set, 'Value', 'TEXT', 'Multiline text content\\nthat wraps across lines');
    const placeholderPropId = addProperty(set, 'Placeholder', 'TEXT', 'Enter text...');

    // Bind property references — value text
    for (const node of valueNodes) {
      setReference(node, 'characters', valuePropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
