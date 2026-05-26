/**
 * @file Select composite component-set script generator for Tier 5
 * @module engine/step4/tier5/select-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Composite select dropdown built from scratch.
 * 3 Appearance (standard/subtle/none) x 2 State (Open/Closed) = 6 variants.
 * Composite: TextInput (trigger with chevron-down icon swap).
 * Control: TextInput instance per appearance.
 * OptionList: 7 SelectItem text rows (visible only for Open state).
 * BOOLEAN: Show OptionList (maps to State axis).
 * TEXT: Placeholder.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

function collectTokenNames(): string[] {
  return [
    'color-dark',
    'neutral-100',
    'surface',
    'neutral-700',
    'space-1',
    'space-4',
    'corner-sm',
  ]
}

export function generateSelectScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const APPEARANCES = ['standard', 'subtle', 'none'];
    const STATES = ['Open', 'Closed'];

    // Phase 0: Resolve dependencies
    const textInputSet = findComponentSet('TextInput');
    if (!textInputSet) throw new Error('TextInput component set not found');

    // Resolve TextInput variant per appearance
    function findTextInputVariant(appearance) {
      for (const child of textInputSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Size=sm') && n.includes('Appearance=' + appearance) && n.includes('State=default') && n.includes('Monospaced=false')) {
          return child;
        }
      }
      return null;
    }

    // Resolve chevron-down icon
    const chevronComp = findComponent('chevron-down');

    // Resolve TextInput boolean property keys
    const tiPropDefs = textInputSet.componentPropertyDefinitions || {};
    const showLeadingKey = Object.keys(tiPropDefs).find(function(k) { return k.startsWith('Show Leading'); });
    const showTrailingKey = Object.keys(tiPropDefs).find(function(k) { return k.startsWith('Show Trailing'); });

    // Load fonts
    const itemStyleInfo = getStyleInfo('B3 Regular');
    await figma.loadFontAsync(itemStyleInfo.fontName);

    const components = [];

    for (let ai = 0; ai < APPEARANCES.length; ai++) {
      const appearance = APPEARANCES[ai];
      const capAppearance = appearance.charAt(0).toUpperCase() + appearance.slice(1);

      const tiVariant = findTextInputVariant(appearance);

      for (let si = 0; si < STATES.length; si++) {
        const state = STATES[si];
        const isOpen = state === 'Open';

        // Root component — vertical layout, HUG both axes
        const comp = makeComponent({
          name: 'Appearance=' + capAppearance + ', State=' + state,
          layoutMode: 'VERTICAL',
          hugH: true,
          hugV: true,
          width: 200,
          height: 100,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 4,
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
          noFill: true,
        });
        comp.x = si * 280;
        comp.y = ai * 300;
        comp.clipsContent = false;
        bindSpacing(comp, 'itemSpacing', 'space-1');

        // -- Control (Trigger) --
        const control = makeFrame({
          parent: comp,
          name: 'Control',
          width: 160,
          height: 28,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 0,
          noFill: true,
        });
        control.clipsContent = false;
        control.layoutSizingHorizontal = 'HUG';
        control.layoutSizingVertical = 'HUG';

        // TextInput instance
        if (tiVariant) {
          const tiInst = makeInstance(tiVariant, control);
          tiInst.name = 'TextInput';
          tiInst.resize(160, 28);
          tiInst.layoutSizingHorizontal = 'FIXED';
          tiInst.layoutSizingVertical = 'FIXED';

          // Enable leading + trailing icons
          const props = {};
          if (showLeadingKey) props[showLeadingKey] = true;
          if (showTrailingKey) props[showTrailingKey] = true;
          if (Object.keys(props).length > 0) {
            try { tiInst.setProperties(props); } catch(e) {}
          }

          // Swap trailing icon to chevron-down
          if (chevronComp) {
            const trailingFrame = tiInst.findOne(function(n) { return n.name === 'Trailing'; });
            if (trailingFrame) {
              const iconInst = trailingFrame.findOne(function(n) { return n.type === 'INSTANCE'; });
              if (iconInst) {
                try { iconInst.swapComponent(chevronComp); } catch(e) {}
              }
            }
          }
        }

        // -- OptionList (dropdown surface) --
        const optionList = makeFrame({
          parent: comp,
          name: 'OptionList',
          width: 160,
          height: 100,
          layoutMode: 'VERTICAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
          paddingTop: 4,
          paddingRight: 4,
          paddingBottom: 4,
          paddingLeft: 4,
          itemSpacing: 4,
        });
        optionList.clipsContent = false;
        optionList.layoutSizingHorizontal = 'FILL';
        optionList.layoutSizingVertical = 'HUG';

        // Surface styling per appearance
        if (appearance === 'none') {
          optionList.fills = [];
        } else {
          optionList.fills = [{ type: 'SOLID', color: { r: 0.89, g: 0.89, b: 0.89 } }];
          bindFill(optionList, 'surface');
        }

        // Padding + gap token bindings
        bindSpacing(optionList, 'paddingTop', 'space-1');
        bindSpacing(optionList, 'paddingBottom', 'space-1');
        bindSpacing(optionList, 'paddingLeft', 'space-1');
        bindSpacing(optionList, 'paddingRight', 'space-1');
        bindSpacing(optionList, 'itemSpacing', 'space-1');

        // Corner radius
        bindCornerRadius(optionList, 'corner-sm');

        // -- SelectItems --
        for (let i = 1; i <= 7; i++) {
          const item = makeFrame({
            parent: optionList,
            name: 'SelectItem' + i,
            width: 140,
            height: 24,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'MIN',
            counterAxisAlignItems: 'CENTER',
            paddingTop: 2,
            paddingRight: 4,
            paddingBottom: 2,
            paddingLeft: 4,
            itemSpacing: 0,
            noFill: true,
          });
          item.clipsContent = false;
          item.layoutSizingHorizontal = 'FILL';
          item.layoutSizingVertical = 'HUG';

          const itemText = figma.createText();
          itemText.name = 'Label';
          item.appendChild(itemText);
          itemText.textStyleId = itemStyleInfo.id;
          itemText.characters = 'Option ' + i;
          itemText.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
          itemText.layoutSizingHorizontal = 'FILL';
          itemText.layoutSizingVertical = 'HUG';
          bindFill(itemText, 'color-dark');
          _n++;
        }

        // Hide OptionList for Closed state
        if (!isOpen) {
          optionList.visible = false;
        }

        // -- Component properties --
        const placeholderPropId = addProperty(comp, 'Placeholder', 'TEXT', 'Select...');
        const showOptionsPropId = addProperty(comp, 'Show OptionList', 'BOOLEAN', isOpen);

        // Bind OptionList visibility to BOOLEAN property
        setReference(optionList, 'visible', showOptionsPropId);

        components.push(comp);
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Select');

    // GRID layout: 2 columns (State) x 3 rows (Appearance)
    applyGrid(set, STATES.length, 32);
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
