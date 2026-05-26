/**
 * @file PasswordInput composite component-set script generator for Tier 3
 * @module engine/step4/tier3/password-input-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Composite builder — TextInput + IconButton instances inside a horizontal root.
 * Reads composite mapping from Library/Component Tokens/Tier-3/password-input-tokens.json.
 * Size (sm/md/lg) x Appearance (standard/subtle/none) x State (default/hover/focused/invalid/disabled/readonly/revealed) = 63 variants.
 * Show Toggle bound via BOOLEAN component property.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import compositeTokensJson from '../../../../../Library/Component Tokens/Tier-3/password-input-tokens.json'

interface CompositeSlotDef {
  readonly component: string
  readonly defaultVariant: Readonly<Record<string, string>>
}

interface CompositeTokenMap {
  readonly componentKey: string
  readonly class: 'composite'
  readonly skeleton: {
    readonly componentKey: string
    readonly layout: string
    readonly spacing: string
    readonly slots: readonly string[]
  }
  readonly slots: Readonly<Record<string, CompositeSlotDef>>
  readonly variantAxes: readonly string[]
  readonly sizeMapping: Readonly<Record<string, Record<string, Record<string, string>>>>
  readonly appearanceMapping: Readonly<Record<string, Record<string, Record<string, string>>>>
  readonly stateMapping: Readonly<Record<string, Record<string, Record<string, string>>>>
}

const compositeTokens = compositeTokensJson as unknown as CompositeTokenMap

function collectTokenNames(): string[] {
  return [compositeTokens.skeleton.spacing]
}

export function generatePasswordInputScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const compositeTokens = ${JSON.stringify(compositeTokens)};
    const SIZES = ${JSON.stringify(Object.keys(compositeTokens.sizeMapping))};
    const APPEARANCES = ${JSON.stringify(Object.keys(compositeTokens.appearanceMapping))};
    const STATES = ${JSON.stringify(Object.keys(compositeTokens.stateMapping))};
    const COL_WIDTH = 360;
    const ROW_HEIGHT = 60;

    // Root frame dimensions per size (input width + gap + toggle width)
    const SIZE_SPECS = {
      sm: { width: 220, height: 28 },
      md: { width: 280, height: 36 },
      lg: { width: 340, height: 44 },
    };

    // ── Phase 0: Resolve dependency component sets ──────────────
    const textInputSet = findComponentSet('TextInput');
    if (!textInputSet) throw new Error('TextInput component set not found — build it first.');
    const iconButtonSet = findComponentSet('IconButton');
    if (!iconButtonSet) throw new Error('IconButton component set not found — build it first.');

    // Find eye/eye-off icon components for INSTANCE_SWAP
    const eyeIcon = findComponent('eye');
    const eyeOffIcon = findComponent('eye-off');

    // Parse variant name string into property map
    function parseVariantName(name) {
      const props = {};
      for (const part of name.split(', ')) {
        const eq = part.indexOf('=');
        if (eq > 0) props[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
      }
      return props;
    }

    // Find a variant component matching all target properties
    function findVariant(set, targetProps) {
      for (const child of set.children) {
        if (child.type !== 'COMPONENT') continue;
        const props = parseVariantName(child.name);
        let match = true;
        for (const [k, v] of Object.entries(targetProps)) {
          if (props[k] !== v) { match = false; break; }
        }
        if (match) return child;
      }
      return null;
    }

    // ── Phase 1: Build all 63 variants ──────────────────────────
    const components = [];
    const toggleNodes = [];

    for (let si = 0; si < SIZES.length; si++) {
      const size = SIZES[si];

      for (let ai = 0; ai < APPEARANCES.length; ai++) {
        const appearance = APPEARANCES[ai];

        for (let sti = 0; sti < STATES.length; sti++) {
          const state = STATES[sti];

          const x = sti * COL_WIDTH;
          const y = (si * APPEARANCES.length + ai) * ROW_HEIGHT;

          // Merge slot properties: default + size + appearance + state
          const sizeMap = compositeTokens.sizeMapping[size] || {};
          const appMap = compositeTokens.appearanceMapping[appearance] || {};
          const stateMap = compositeTokens.stateMapping[state] || {};

          // TextInput variant props
          const inputProps = {
            ...compositeTokens.slots.InputSlot.defaultVariant,
            ...(sizeMap.InputSlot || {}),
            ...(appMap.InputSlot || {}),
            ...(stateMap.InputSlot || {}),
          };

          // IconButton variant props (filter _iconSwap signal)
          const toggleRaw = {
            ...compositeTokens.slots.ToggleSlot.defaultVariant,
            ...(sizeMap.ToggleSlot || {}),
            ...(appMap.ToggleSlot || {}),
            ...(stateMap.ToggleSlot || {}),
          };
          const toggleProps = {};
          let iconSwapTarget = null;
          for (const [k, v] of Object.entries(toggleRaw)) {
            if (k === '_iconSwap') { iconSwapTarget = v; continue; }
            toggleProps[k] = v;
          }

          // Find matching child variants
          const inputVariant = findVariant(textInputSet, inputProps);
          const toggleVariant = findVariant(iconButtonSet, toggleProps);

          // Root component — horizontal: input + toggle
          const sizeSpec = SIZE_SPECS[size] || SIZE_SPECS.md;
          const comp = makeComponent({
            name: 'Size=' + size + ', Appearance=' + appearance + ', State=' + state,
            width: sizeSpec.width,
            height: sizeSpec.height,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            itemSpacing: 8,
            noFill: true,
          });
          comp.x = x;
          comp.y = y;
          comp.clipsContent = false;

          // Bind gap to skeleton spacing token
          bindSpacing(comp, 'itemSpacing', compositeTokens.skeleton.spacing);

          // TextInput instance — HUG horizontal inside root
          if (inputVariant) {
            const inputInst = makeInstance(inputVariant, comp);
            inputInst.layoutSizingHorizontal = 'HUG';

            // Set text + hide leading/trailing icons via component properties
            const instProps = inputInst.componentProperties;
            const propsToSet = {};
            for (const [key, def] of Object.entries(instProps)) {
              if (def.type === 'TEXT' && key.startsWith('Value')) {
                propsToSet[key] = 'Password...';
              }
              if (def.type === 'BOOLEAN' && (key.startsWith('Show Leading') || key.startsWith('Show Trailing'))) {
                propsToSet[key] = false;
              }
            }
            if (Object.keys(propsToSet).length > 0) {
              inputInst.setProperties(propsToSet);
            }
          }

          // IconButton instance (visibility toggle)
          if (toggleVariant) {
            const toggleInst = makeInstance(toggleVariant, comp);
            toggleNodes.push(toggleInst);

            // Swap icon: eye by default, eye-off for revealed state
            const targetIcon = iconSwapTarget ? eyeOffIcon : eyeIcon;
            if (targetIcon) {
              const instProps = toggleInst.componentProperties;
              for (const [key, def] of Object.entries(instProps)) {
                if (def.type === 'INSTANCE_SWAP') {
                  toggleInst.setProperties({ [key]: targetIcon.id });
                  break;
                }
              }
            }
          }

          components.push(comp);
        }
      }
    }

    // ── Phase 2: Combine as component set ───────────────────────
    const set = combineVariants(components, 'PasswordInput');
    const totalWidth = STATES.length * COL_WIDTH + 40;
    const totalHeight = SIZES.length * APPEARANCES.length * ROW_HEIGHT + 40;
    set.resize(totalWidth, totalHeight);

    // ── Phase 3: Component properties ───────────────────────────
    const showTogglePropId = addProperty(set, 'Show Toggle', 'BOOLEAN', true);

    // Bind toggle instance visibility to Show Toggle property
    for (const node of toggleNodes) {
      setReference(node, 'visible', showTogglePropId);
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
