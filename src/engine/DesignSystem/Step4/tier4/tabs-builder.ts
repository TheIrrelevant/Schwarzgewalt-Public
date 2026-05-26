/**
 * @file Tabs composite component-set script generator for Tier 4
 * @module engine/step4/tier4/tabs-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/tabs-tokens.json.
 * Composite: resolves Button dependency for "Go Last Tab" button.
 * 3 tabs x 2 types (default/controlled) = 6 variants.
 * Active tab: info-500 text + 2px underline, Inactive: neutral-500 text, no underline.
 * TabList (horizontal) + ContentContainer (vertical) layout.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import tabsTokensJson from '../../../../../Library/Component Tokens/Tier-4/tabs-tokens.json'

interface TabsTokenMap {
  readonly componentKey: string
  readonly tokens: Record<string, string>
  readonly tabs: readonly string[]
}

const tabsTokens = tabsTokensJson as unknown as TabsTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const val of Object.values(tabsTokens.tokens)) {
    tokens.add(val)
  }
  tokens.add('space-2')
  tokens.add('space-4')
  tokens.add('color-dark')
  tokens.add('neutral-500')
  return [...tokens]
}

export function generateTabsScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const TAB_NAMES = ${JSON.stringify(tabsTokens.tabs)};
    const TOKENS = ${JSON.stringify(tabsTokens.tokens)};
    const TAB_HEIGHT = 40;
    const UNDERLINE_HEIGHT = 2;
    const CONTAINER_WIDTH = 400;
    const CONTAINER_HEIGHT = 200;
    const TYPES = ['default', 'controlled'];

    // Phase 0: Resolve Button dependency for controlled type
    const buttonSet = findComponentSet('Button');
    let buttonDefaultVariant = null;
    let buttonDisabledVariant = null;

    if (buttonSet) {
      for (const child of buttonSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const name = child.name || '';
        if (name.includes('Appearance=subtle') && name.includes('Size=sm') && name.includes('State=default') && !buttonDefaultVariant) {
          buttonDefaultVariant = child;
        }
        if (name.includes('Appearance=subtle') && name.includes('Size=sm') && name.includes('State=disabled') && !buttonDisabledVariant) {
          buttonDisabledVariant = child;
        }
      }
    }

    // Load fonts
    const headlineInfo = getStyleInfo('H5 Headline');
    await figma.loadFontAsync(headlineInfo.fontName);
    const bodyInfo = getStyleInfo('B3 Regular');
    await figma.loadFontAsync(bodyInfo.fontName);

    const components = [];

    for (let typeIdx = 0; typeIdx < TYPES.length; typeIdx++) {
      const typeName = TYPES[typeIdx];
      const showButton = typeName === 'controlled';

      for (let activeIdx = 0; activeIdx < TAB_NAMES.length; activeIdx++) {
        const activeTabName = TAB_NAMES[activeIdx];
        const isLastTab = activeIdx === TAB_NAMES.length - 1;
        const col = activeIdx;
        const row = typeIdx;

        // Root component — vertical layout
        const comp = makeComponent({
          name: 'Tab=' + activeTabName + ', Type=' + typeName,
          layoutMode: 'VERTICAL',
          hugH: true,
          hugV: true,
          width: CONTAINER_WIDTH,
          height: 300,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 0,
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
          noFill: true,
        });
        comp.x = col * (CONTAINER_WIDTH + 60);
        comp.y = row * (CONTAINER_HEIGHT + TAB_HEIGHT + 100);
        comp.clipsContent = false;

        // TabList — horizontal row
        const tabList = makeFrame({
          parent: comp,
          name: 'TabList',
          width: CONTAINER_WIDTH,
          height: TAB_HEIGHT,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          itemSpacing: 0,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          noFill: true,
        });
        tabList.clipsContent = false;

        // Build each tab trigger
        for (let i = 0; i < TAB_NAMES.length; i++) {
          const tabName = TAB_NAMES[i];
          const isActive = i === activeIdx;

          // Tab frame — vertical (text + underline)
          const tabFrame = makeFrame({
            parent: tabList,
            name: tabName,
            width: 120,
            height: TAB_HEIGHT,
            layoutMode: 'VERTICAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            paddingTop: 8,
            paddingRight: 16,
            paddingBottom: 0,
            paddingLeft: 16,
            itemSpacing: 8,
            noFill: true,
          });
          tabFrame.clipsContent = false;
          tabFrame.layoutSizingHorizontal = 'HUG';
          tabFrame.layoutSizingVertical = 'HUG';
          bindSpacing(tabFrame, 'paddingTop', 'space-2');
          bindSpacing(tabFrame, 'paddingLeft', 'space-4');
          bindSpacing(tabFrame, 'paddingRight', 'space-4');
          bindSpacing(tabFrame, 'itemSpacing', 'space-2');

          // Tab label text
          const label = figma.createText();
          label.name = tabName + 'Label';
          tabFrame.appendChild(label);
          label.textStyleId = headlineInfo.id;
          label.characters = tabName;
          label.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
          bindFill(label, isActive ? TOKENS.activeText : TOKENS.inactiveText);
          _n++;

          // Underline
          const underline = figma.createRectangle();
          underline.name = 'Underline';
          tabFrame.appendChild(underline);
          underline.resize(80, UNDERLINE_HEIGHT);
          underline.layoutSizingHorizontal = 'FILL';
          underline.layoutSizingVertical = 'FIXED';
          if (isActive) {
            underline.fills = [{ type: 'SOLID', color: { r: 0.2, g: 0.4, b: 0.9 } }];
            bindFill(underline, TOKENS.underline);
          } else {
            underline.fills = [];
          }
          _n++;
        }

        // ContentContainer — below tab list
        const container = makeFrame({
          parent: comp,
          name: 'ContentContainer',
          width: CONTAINER_WIDTH,
          height: CONTAINER_HEIGHT,
          layoutMode: 'VERTICAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 16,
          paddingRight: 16,
          paddingBottom: 16,
          paddingLeft: 16,
          itemSpacing: 16,
        });
        container.clipsContent = false;
        container.layoutSizingHorizontal = 'FILL';
        container.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
        bindFill(container, 'neutral-500');
        bindSpacing(container, 'paddingTop', 'space-4');
        bindSpacing(container, 'paddingRight', 'space-4');
        bindSpacing(container, 'paddingBottom', 'space-4');
        bindSpacing(container, 'paddingLeft', 'space-4');
        bindSpacing(container, 'itemSpacing', 'space-4');

        // Content text
        const contentText = figma.createText();
        contentText.name = 'Content';
        container.appendChild(contentText);
        contentText.textStyleId = bodyInfo.id;
        contentText.characters = activeTabName + ' Context';
        contentText.fills = [{ type: 'SOLID', color: { r: 0.1, g: 0.1, b: 0.1 } }];
        bindFill(contentText, 'color-dark');
        _n++;

        // "Go Last Tab" button for controlled type
        if (showButton) {
          const btnVariant = isLastTab ? buttonDisabledVariant : buttonDefaultVariant;
          if (btnVariant) {
            const btnInst = makeInstance(btnVariant, comp);
            btnInst.name = 'GoLastTab';
            // Set button label via text child
            const textChildren = btnInst.findAll(function(n) { return n.type === 'TEXT'; });
            if (textChildren.length > 0) {
              await figma.loadFontAsync(textChildren[0].fontName);
              textChildren[0].characters = 'Go Last Tab';
            }
            // Hide leading/trailing icons via BOOLEAN properties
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
        }

        components.push(comp);
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Tabs');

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
