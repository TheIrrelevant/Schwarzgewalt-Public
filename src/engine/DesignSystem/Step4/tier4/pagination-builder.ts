/**
 * @file Pagination composite component-set script generator for Tier 4
 * @module engine/step4/tier4/pagination-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads composite mapping from Library/Component Tokens/Tier-4/pagination-tokens.json.
 * Composite: PreviousSlot (IconButton chevron-left), Page1-5Slot (Button), NextSlot (IconButton chevron-right).
 * Navigation (first-page/middle/last-page) x Range (full/collapsed) = 6 variants.
 * No own token aliases — all styling inherited from child components.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import paginationTokensJson from '../../../../../Library/Component Tokens/Tier-4/pagination-tokens.json'

interface PaginationSlotDef {
  readonly component: string
  readonly defaultVariant: Readonly<Record<string, string>>
  readonly icon?: string
  readonly label?: string
}

interface PaginationTokenMap {
  readonly componentKey: string
  readonly class: string
  readonly skeleton: {
    readonly layout: string
    readonly spacing: string
    readonly slots: readonly string[]
  }
  readonly slots: Readonly<Record<string, PaginationSlotDef>>
  readonly variantAxes: readonly string[]
  readonly navigationMapping: Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>>
  readonly rangeMapping: Readonly<Record<string, {
    readonly _visibleSlots?: readonly string[]
    readonly _labels?: Readonly<Record<string, string>>
    readonly [key: string]: unknown
  }>>
}

const paginationTokens = paginationTokensJson as unknown as PaginationTokenMap

function collectTokenNames(): string[] {
  return ['space-2', 'space-4']
}

export function generatePaginationScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  const SLOT_ORDER = paginationTokens.skeleton.slots
  const NAVIGATIONS = Object.keys(paginationTokens.navigationMapping)
  const RANGES = Object.keys(paginationTokens.rangeMapping)

  return `
    ${componentPreamble(tokenPathMap)}

    var SLOT_ORDER = ${JSON.stringify(SLOT_ORDER)};
    var SLOTS = ${JSON.stringify(paginationTokens.slots)};
    var NAVIGATIONS = ${JSON.stringify(NAVIGATIONS)};
    var RANGES = ${JSON.stringify(RANGES)};
    var NAV_MAPPING = ${JSON.stringify(paginationTokens.navigationMapping)};
    var RANGE_MAPPING = ${JSON.stringify(paginationTokens.rangeMapping)};
    var BOOLEAN_KEYS = new Set(['Show Leading Icon', 'Show Trailing Icon']);

    // Phase 0: Resolve Button + IconButton component sets
    var buttonSet = findComponentSet('Button');
    var iconButtonSet = findComponentSet('IconButton');

    if (!buttonSet) throw new Error('Button component set not found — build Tier 1 first');
    if (!iconButtonSet) throw new Error('IconButton component set not found — build Tier 1 first');

    // Cache Button component property definitions
    var btnPropDefs = buttonSet.componentPropertyDefinitions || {};
    var btnTextKey = null;
    var btnBoolKeys = {};
    for (var bk of Object.keys(btnPropDefs)) {
      if (btnPropDefs[bk].type === 'TEXT' && !btnTextKey) {
        btnTextKey = bk;
      }
      if (btnPropDefs[bk].type === 'BOOLEAN') {
        for (var boolName of ['Show Leading Icon', 'Show Trailing Icon']) {
          if (bk.startsWith(boolName) || bk === boolName) {
            btnBoolKeys[boolName] = bk;
          }
        }
      }
    }

    // Find Lucide icon components for chevron-left / chevron-right
    var chevronLeft = findComponent('chevron-left');
    var chevronRight = findComponent('chevron-right');

    // Helper: find a variant in a component set by property match (excluding booleans)
    function findVariant(set, targetProps) {
      var variantAxisProps = [];
      for (var pk of Object.keys(targetProps)) {
        if (!BOOLEAN_KEYS.has(pk)) {
          variantAxisProps.push([pk, targetProps[pk]]);
        }
      }
      for (var child of set.children) {
        if (child.type !== 'COMPONENT') continue;
        var n = child.name || '';
        var allMatch = true;
        for (var vp of variantAxisProps) {
          if (!n.includes(vp[0] + '=' + vp[1])) {
            allMatch = false;
            break;
          }
        }
        if (allMatch) return child;
      }
      return null;
    }

    // Helper: capitalize hyphenated string (first-page -> First-Page)
    function capitalize(s) {
      return s.split('-').map(function(p) {
        return p.charAt(0).toUpperCase() + p.slice(1);
      }).join('-');
    }

    // Helper: swap icon inside an IconButton instance
    function swapIcon(inst, iconComp) {
      if (!iconComp) return;
      var iconChildren = inst.findAll(function(n) { return n.type === 'INSTANCE'; });
      if (iconChildren.length > 0) {
        try { iconChildren[0].swapComponent(iconComp); } catch(e) {}
      }
    }

    // Helper: set boolean properties on a Button instance (hide leading/trailing icons)
    function applyBooleans(inst, props) {
      var boolProps = {};
      for (var name of ['Show Leading Icon', 'Show Trailing Icon']) {
        var key = btnBoolKeys[name];
        if (!key) continue;
        var val = props[name];
        boolProps[key] = val === 'true';
      }
      if (Object.keys(boolProps).length > 0) {
        try { inst.setProperties(boolProps); } catch(e) {}
      }
    }

    // Phase 1: Build all 6 variants
    var components = [];

    for (var ni = 0; ni < NAVIGATIONS.length; ni++) {
      var nav = NAVIGATIONS[ni];
      var capNav = capitalize(nav);

      for (var ri = 0; ri < RANGES.length; ri++) {
        var range = RANGES[ri];
        var capRange = capitalize(range);

        // Root component — horizontal layout, HUG sizing
        var comp = makeComponent({
          name: 'Navigation=' + capNav + ', Range=' + capRange,
          layoutMode: 'HORIZONTAL',
          hugH: true,
          hugV: true,
          width: 400,
          height: 40,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 8,
          counterAxisAlignItems: 'CENTER',
          noFill: true,
        });
        comp.x = ni * 500;
        comp.y = ri * 80;
        comp.clipsContent = false;
        bindSpacing(comp, 'itemSpacing', 'space-2');

        // Navigation + range overrides for this variant
        var navOverrides = NAV_MAPPING[nav] || {};
        var rangeLabels = (RANGE_MAPPING[range] || {})._labels || {};

        // Build each slot in order
        for (var si = 0; si < SLOT_ORDER.length; si++) {
          var slotName = SLOT_ORDER[si];
          var slotDef = SLOTS[slotName];
          var slotNavOverride = navOverrides[slotName] || {};

          // Merge: defaultVariant + navigation overrides
          var finalProps = {};
          for (var dk of Object.keys(slotDef.defaultVariant)) {
            finalProps[dk] = slotDef.defaultVariant[dk];
          }
          for (var ok of Object.keys(slotNavOverride)) {
            finalProps[ok] = slotNavOverride[ok];
          }

          // Resolve label: range-specific override > slot default
          var label = rangeLabels[slotName] !== undefined ? rangeLabels[slotName] : slotDef.label;

          if (slotDef.component === 'icon-button') {
            // IconButton slot (PreviousSlot / NextSlot)
            var ibVariant = findVariant(iconButtonSet, finalProps);
            if (ibVariant) {
              var ibInst = makeInstance(ibVariant, comp);
              ibInst.name = slotName;
              var iconComp = slotDef.icon === 'chevron-left' ? chevronLeft : chevronRight;
              swapIcon(ibInst, iconComp);
            }
          } else {
            // Button slot (Page1-5Slot)
            var btnVariant = findVariant(buttonSet, finalProps);
            if (btnVariant) {
              var btnInst = makeInstance(btnVariant, comp);
              btnInst.name = slotName;

              // Set label text
              if (label && btnTextKey) {
                try { btnInst.setProperties({ [btnTextKey]: label }); } catch(e) {}
              }

              // Hide leading/trailing icons
              applyBooleans(btnInst, finalProps);
            }
          }
        }

        components.push(comp);
      }
    }

    // Phase 2: Combine as component set
    var set = combineVariants(components, 'Pagination');

    // Phase 3: GRID layout with token binding
    applyGrid(set, NAVIGATIONS.length, 32);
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
