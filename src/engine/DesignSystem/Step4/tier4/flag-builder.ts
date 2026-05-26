/**
 * @file Flag composite component-set script generator for Tier 4
 * @module engine/step4/tier4/flag-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/flag-tokens.json.
 * Composite: LeadingIcon (Lucide per appearance), SuffixIcon (IconButton + Lucide per type),
 * ACT1 (Button per appearance), ACT2 (Link instance).
 * 5 appearances x 3 types = 15 variants.
 * BOOLEAN: Show Description, Show Action.
 * TEXT: Title, Description.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import flagTokensJson from '../../../../../Library/Component Tokens/Tier-4/flag-tokens.json'

interface FlagTokenMap {
  readonly componentKey: string
  readonly aliases: Record<string, string>
  readonly types: readonly string[]
  readonly appearances: readonly string[]
  readonly leadingIcon: { readonly icons: Record<string, string> }
  readonly suffixIcon: { readonly icons: Record<string, string> }
  readonly slots: Record<string, {
    readonly component: string
    readonly defaultVariant: Record<string, string>
  }>
}

const flagTokens = flagTokensJson as unknown as FlagTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(flagTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('space-2')
  tokens.add('space-4')
  return [...tokens]
}

export function generateFlagScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const TYPES = ${JSON.stringify(flagTokens.types)};
    const APPEARANCES = ${JSON.stringify(flagTokens.appearances)};
    const LEADING_ICONS = ${JSON.stringify(flagTokens.leadingIcon.icons)};
    const SUFFIX_ICONS = ${JSON.stringify(flagTokens.suffixIcon.icons)};
    const ALIASES = ${JSON.stringify(flagTokens.aliases)};

    const PLACEHOLDER_COLORS = {
      info: { r: 0.2, g: 0.47, b: 0.87 },
      success: { r: 0.18, g: 0.64, b: 0.37 },
      warning: { r: 0.988, g: 0.655, b: 0.0 },
      error: { r: 0.788, g: 0.216, b: 0.173 },
      discovery: { r: 0.44, g: 0.32, b: 0.78 },
    };

    // Phase 0: Resolve dependencies
    const buttonSet = findComponentSet('Button');
    const iconButtonSet = findComponentSet('IconButton');
    const linkSet = findComponentSet('Link');

    // Resolve Button variants per appearance
    const buttonByAppearance = {};
    if (buttonSet) {
      for (const app of APPEARANCES) {
        const btnApp = app === 'error' ? 'danger' : (app === 'discovery' ? 'primary' : app);
        for (const child of buttonSet.children) {
          if (child.type !== 'COMPONENT') continue;
          const n = child.name || '';
          if (n.includes('Appearance=' + btnApp) && n.includes('Size=sm') && n.includes('State=default')) {
            buttonByAppearance[app] = child;
            break;
          }
        }
      }
    }

    // Resolve IconButton (subtle, square, sm, default)
    let iconButtonVariant = null;
    if (iconButtonSet) {
      for (const child of iconButtonSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Appearance=subtle') && n.includes('Shape=square') && n.includes('Size=sm') && n.includes('State=default')) {
          iconButtonVariant = child;
          break;
        }
      }
    }

    // Resolve Link (default, default)
    let linkVariant = null;
    if (linkSet) {
      for (const child of linkSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Appearance=default') && n.includes('State=default')) {
          linkVariant = child;
          break;
        }
      }
    }

    // Load fonts
    const bodyInfo = getStyleInfo('B3 Regular');
    await figma.loadFontAsync(bodyInfo.fontName);

    const components = [];

    for (let ai = 0; ai < APPEARANCES.length; ai++) {
      const appearance = APPEARANCES[ai];
      const capApp = appearance.charAt(0).toUpperCase() + appearance.slice(1);
      const pc = PLACEHOLDER_COLORS[appearance] || PLACEHOLDER_COLORS.info;

      for (let ti = 0; ti < TYPES.length; ti++) {
        const type = TYPES[ti];
        const capType = type.charAt(0).toUpperCase() + type.slice(1);
        const isCollapsed = type === 'collapsed';
        const isDefault = type === 'default';

        // Root component — vertical layout
        const comp = makeComponent({
          name: 'Appearance=' + capApp + ', Type=' + capType,
          layoutMode: 'VERTICAL',
          hugH: true,
          hugV: true,
          width: 400,
          height: 200,
          paddingTop: 8,
          paddingRight: 16,
          paddingBottom: 8,
          paddingLeft: 16,
          itemSpacing: 8,
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
        });
        comp.x = ti * 500;
        comp.y = ai * 200;
        comp.clipsContent = false;

        // Set fill
        comp.fills = [{ type: 'SOLID', color: pc }];
        bindFill(comp, 'flag/' + appearance + '/fill');

        // Bind padding + gap
        bindSpacing(comp, 'paddingTop', 'space-2');
        bindSpacing(comp, 'paddingBottom', 'space-2');
        bindSpacing(comp, 'paddingLeft', 'space-4');
        bindSpacing(comp, 'paddingRight', 'space-4');
        bindSpacing(comp, 'itemSpacing', 'space-2');

        // ── Header (HORIZONTAL) ───────────────────────────────
        const header = makeFrame({
          parent: comp,
          name: 'Header',
          width: 300,
          height: 36,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          itemSpacing: 8,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          noFill: true,
        });
        header.clipsContent = false;
        header.layoutSizingHorizontal = 'HUG';
        header.layoutSizingVertical = 'HUG';
        bindSpacing(header, 'itemSpacing', 'space-2');

        // LeadingIcon
        const iconName = LEADING_ICONS[appearance];
        const iconComp = iconName ? findComponent(iconName) : null;
        if (iconComp) {
          const iconInst = makeInstance(iconComp, header);
          iconInst.name = 'LeadingIcon';
          iconInst.resize(16, 16);
          clearFill(iconInst);
          iconInst.layoutSizingHorizontal = 'FIXED';
          iconInst.layoutSizingVertical = 'FIXED';
          const vec = findVectorChild(iconInst);
          if (vec) {
            setStroke(vec, 2, 'flag/' + appearance + '/icon');
          }
        }

        // Title text
        const titleText = figma.createText();
        titleText.name = 'Title';
        header.appendChild(titleText);
        titleText.textStyleId = bodyInfo.id;
        titleText.characters = "We're having trouble connecting";
        titleText.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
        titleText.layoutSizingHorizontal = 'FILL';
        titleText.layoutSizingVertical = 'HUG';
        bindFill(titleText, 'flag/' + appearance + '/title');
        _n++;

        // SuffixIcon (IconButton with swapped icon)
        if (iconButtonVariant) {
          const ibInst = makeInstance(iconButtonVariant, header);
          ibInst.name = 'SuffixAction';
          // Swap icon to type-specific suffix
          const suffixIconName = SUFFIX_ICONS[type];
          if (suffixIconName) {
            const suffixComp = findComponent(suffixIconName);
            if (suffixComp) {
              const iconChildren = ibInst.findAll(function(n) { return n.type === 'INSTANCE'; });
              if (iconChildren.length > 0) {
                try { iconChildren[0].swapComponent(suffixComp); } catch(e) {}
              }
            }
          }
        }

        // ── Description ───────────────────────────────────────
        const descFrame = makeFrame({
          parent: comp,
          name: 'Description',
          width: 300,
          height: 21,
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
        descFrame.clipsContent = false;
        descFrame.layoutSizingHorizontal = 'FILL';
        descFrame.layoutSizingVertical = 'HUG';

        const descText = figma.createText();
        descText.name = 'DescriptionText';
        descFrame.appendChild(descText);
        descText.textStyleId = bodyInfo.id;
        descText.characters = 'Check your internet connection and try again.';
        descText.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
        descText.layoutSizingHorizontal = 'FILL';
        descText.layoutSizingVertical = 'HUG';
        bindFill(descText, 'flag/' + appearance + '/text');
        _n++;

        // Hide description in collapsed type
        if (isCollapsed) {
          descFrame.visible = false;
        }

        // ── Action row ────────────────────────────────────────
        const actionRow = makeFrame({
          parent: comp,
          name: 'Action',
          width: 200,
          height: 37,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          itemSpacing: 8,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          noFill: true,
        });
        actionRow.clipsContent = false;
        actionRow.layoutSizingHorizontal = 'HUG';
        actionRow.layoutSizingVertical = 'HUG';
        bindSpacing(actionRow, 'itemSpacing', 'space-2');

        // ACT1: Button (appearance-specific)
        const btnVariant = buttonByAppearance[appearance];
        if (btnVariant) {
          const btnInst = makeInstance(btnVariant, actionRow);
          btnInst.name = 'ACT1';
          // Hide leading/trailing icons
          if (buttonSet) {
            const propDefs = buttonSet.componentPropertyDefinitions || {};
            const hideProps = {};
            for (const [key, def] of Object.entries(propDefs)) {
              if (def.type === 'BOOLEAN' && (key.toLowerCase().includes('leading') || key.toLowerCase().includes('trailing'))) {
                hideProps[key] = false;
              }
            }
            if (Object.keys(hideProps).length > 0) {
              try { btnInst.setProperties(hideProps); } catch(e) {}
            }
          }
        }

        // ACT2: Link
        if (linkVariant) {
          const linkInst = makeInstance(linkVariant, actionRow);
          linkInst.name = 'ACT2';
        }

        // Hide action in collapsed and default types
        if (isCollapsed || isDefault) {
          actionRow.visible = false;
        }

        // ── Component properties ──────────────────────────────
        const titlePropId = addProperty(comp, 'Title', 'TEXT', "We're having trouble connecting");
        const descPropId = addProperty(comp, 'Description', 'TEXT', 'Check your internet connection and try again.');
        const showDescPropId = addProperty(comp, 'Show Description', 'BOOLEAN', !isCollapsed);
        const showActionPropId = addProperty(comp, 'Show Action', 'BOOLEAN', type === 'expanded');

        // Bind references
        for (const child of comp.children) {
          if (child.name === 'Header') {
            for (const hChild of child.children) {
              if (hChild.name === 'Title' && hChild.type === 'TEXT') {
                setReference(hChild, 'characters', titlePropId);
              }
            }
          }
          if (child.name === 'Description') {
            setReference(child, 'visible', showDescPropId);
            for (const dChild of child.children) {
              if (dChild.type === 'TEXT') {
                setReference(dChild, 'characters', descPropId);
              }
            }
          }
          if (child.name === 'Action') {
            setReference(child, 'visible', showActionPropId);
          }
        }

        components.push(comp);
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Flag');

    // GRID layout: 3 columns (types) x 5 rows (appearances)
    applyGrid(set, TYPES.length, 32);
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
