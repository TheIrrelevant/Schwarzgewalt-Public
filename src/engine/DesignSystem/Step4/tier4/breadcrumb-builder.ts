/**
 * @file Breadcrumb composite component-set script generator for Tier 4
 * @module engine/step4/tier4/breadcrumb-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/breadcrumb-tokens.json.
 * Composite: resolves Link component set, creates instances with "/" separators.
 * 6 Type variants: full, collapse-start, collapse-end, collapse-mid, icon-start, icon-end.
 * Disabled Link on current (last) page item.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import breadcrumbTokensJson from '../../../../../Library/Component Tokens/Tier-4/breadcrumb-tokens.json'

interface BreadcrumbTokenMap {
  readonly componentKey: string
  readonly skeleton: { readonly layout: string; readonly spacing: string }
  readonly slots: Record<string, { readonly label: string }>
  readonly separator: string
  readonly typeMapping: Record<string, {
    readonly _visibleSlots: readonly string[]
    readonly _disabledSlot: string
    readonly _labels?: Record<string, string>
    readonly _icons?: Record<string, { readonly position: string; readonly icon: string; readonly strokeToken: string }>
  }>
}

const breadcrumbTokens = breadcrumbTokensJson as unknown as BreadcrumbTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  tokens.add('space-1')
  tokens.add('space-4')
  tokens.add('border-width-thick')
  // Icon stroke tokens from typeMapping
  for (const typeConfig of Object.values(breadcrumbTokens.typeMapping)) {
    if (typeConfig._icons) {
      for (const iconDef of Object.values(typeConfig._icons)) {
        tokens.add(iconDef.strokeToken)
      }
    }
  }
  return [...tokens]
}

export function generateBreadcrumbScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const tokenData = ${JSON.stringify(breadcrumbTokens)};
    const TYPES = ${JSON.stringify(Object.keys(breadcrumbTokens.typeMapping))};
    const COL_WIDTH = 800;
    const ROW_HEIGHT = 60;
    const SEPARATOR = ${JSON.stringify(breadcrumbTokens.separator)};

    // Phase 0: Resolve Link component set
    const linkSet = findComponentSet('Link');
    let defaultLinkVariant = null;
    let disabledLinkVariant = null;

    if (linkSet) {
      for (const child of linkSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const name = child.name || '';
        if (name.includes('State=default') && !defaultLinkVariant) {
          defaultLinkVariant = child;
        }
        if (name.includes('State=disabled') && !disabledLinkVariant) {
          disabledLinkVariant = child;
        }
      }
      // Fallback
      if (!defaultLinkVariant && linkSet.children.length > 0) {
        defaultLinkVariant = linkSet.children[0];
      }
      if (!disabledLinkVariant) {
        disabledLinkVariant = defaultLinkVariant;
      }
    }

    // Resolve separator font
    const sepStyleInfo = getStyleInfo('B4 Regular');
    await figma.loadFontAsync(sepStyleInfo.fontName);

    const components = [];

    for (let ti = 0; ti < TYPES.length; ti++) {
      const typeName = TYPES[ti];
      const typeConfig = tokenData.typeMapping[typeName];
      const visibleSlots = typeConfig._visibleSlots;
      const labels = typeConfig._labels || {};
      const disabledSlot = typeConfig._disabledSlot;
      const icons = typeConfig._icons || {};

      const col = ti % 3;
      const row = Math.floor(ti / 3);
      const x = col * COL_WIDTH;
      const y = row * ROW_HEIGHT;

      // Capitalize type name for variant
      const capName = typeName.split('-').map(function(p) {
        return p.charAt(0).toUpperCase() + p.slice(1);
      }).join('-');

      // Root component — HUG sizing, horizontal layout
      const comp = makeComponent({
        name: 'Type=' + capName,
        layoutMode: 'HORIZONTAL',
        hugH: true,
        hugV: true,
        width: 600,
        height: 20,
        paddingTop: 0,
        paddingRight: 0,
        paddingBottom: 0,
        paddingLeft: 0,
        itemSpacing: 4,
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: 'CENTER',
        noFill: true,
      });
      comp.x = x;
      comp.y = y;
      comp.clipsContent = false;

      // Bind spacing to space-1 token
      bindSpacing(comp, 'itemSpacing', 'space-1');

      // Populate with visible items + separators
      for (let i = 0; i < visibleSlots.length; i++) {
        const slotName = visibleSlots[i];
        const slotDef = tokenData.slots[slotName];

        // Separator before each item except first
        if (i > 0) {
          const sep = figma.createText();
          sep.name = 'Sep' + i;
          comp.appendChild(sep);
          sep.textStyleId = sepStyleInfo.id;
          sep.characters = SEPARATOR;
          _n++;
        }

        // Leading icon (if defined for this slot)
        const iconDef = icons[slotName];
        if (iconDef && iconDef.position === 'leading') {
          const iconComp = findComponent(iconDef.icon);
          if (iconComp) {
            const iconInst = makeInstance(iconComp, comp);
            iconInst.name = iconDef.icon;
            iconInst.resize(14, 14);
            clearFill(iconInst);
            // Bind stroke on vector child
            const vec = findVectorChild(iconInst);
            if (vec) {
              setStroke(vec, 2, iconDef.strokeToken);
            }
          }
        }

        // Link instance (disabled or default)
        const isDisabled = slotName === disabledSlot;
        const linkVariant = isDisabled ? disabledLinkVariant : defaultLinkVariant;

        if (linkVariant) {
          const linkInst = linkVariant.createInstance();
          comp.appendChild(linkInst);
          linkInst.name = slotName;
          _n++;

          // Set label text via instance properties
          const label = labels[slotName] || (slotDef ? slotDef.label : 'Item');
          if (linkSet) {
            const propDefs = linkSet.componentPropertyDefinitions || {};
            for (const [key, def] of Object.entries(propDefs)) {
              if (def.type === 'TEXT') {
                try {
                  linkInst.setProperties({ [key]: label });
                } catch (e) {
                  // Property may not exist on this variant
                }
                break;
              }
            }
          }
        }

        // Trailing icon (if defined for this slot)
        if (iconDef && iconDef.position === 'trailing') {
          const iconComp = findComponent(iconDef.icon);
          if (iconComp) {
            const iconInst = makeInstance(iconComp, comp);
            iconInst.name = iconDef.icon;
            iconInst.resize(14, 14);
            clearFill(iconInst);
            // Bind stroke on vector child
            const vec = findVectorChild(iconInst);
            if (vec) {
              setStroke(vec, 2, iconDef.strokeToken);
            }
          }
        }
      }

      components.push(comp);
    }

    // Combine as component set
    const set = combineVariants(components, 'Breadcrumb');

    // GRID layout with space-4 token binding
    applyGrid(set, 3, 32);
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
