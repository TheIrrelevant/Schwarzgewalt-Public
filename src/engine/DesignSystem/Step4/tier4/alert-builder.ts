/**
 * @file Alert composite component-set script generator for Tier 4
 * @module engine/step4/tier4/alert-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/alert-tokens.json.
 * Composite: LeadingIcon = Lucide icon instance, Action = Link instance.
 * 3 Appearance variants (announcement/warning/error).
 * BOOLEAN properties: Show Leading, Show Action.
 * TEXT property: Content.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import alertTokensJson from '../../../../../Library/Component Tokens/Tier-4/alert-tokens.json'

interface AlertTokenMap {
  readonly componentKey: string
  readonly aliases: Record<string, string>
  readonly appearances: readonly string[]
  readonly leadingIcon: {
    readonly icons: Record<string, string>
  }
  readonly slots: Record<string, {
    readonly component: string
    readonly defaultVariant: Record<string, string>
  }>
}

const alertTokens = alertTokensJson as unknown as AlertTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(alertTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('space-2')
  tokens.add('space-3')
  tokens.add('space-4')
  return [...tokens]
}

export function generateAlertScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const APPEARANCES = ${JSON.stringify(alertTokens.appearances)};
    const ICON_NAMES = ${JSON.stringify(alertTokens.leadingIcon.icons)};
    const ALIASES = ${JSON.stringify(alertTokens.aliases)};
    const ICON_SIZE = 16;
    const TEXT_STYLE_NAME = 'B3 Regular';

    const PLACEHOLDER_COLORS = {
      announcement: { r: 0.094, g: 0.384, b: 0.855 },
      warning: { r: 0.988, g: 0.655, b: 0.0 },
      error: { r: 0.788, g: 0.216, b: 0.173 },
    };

    // Phase 0: Resolve Link dependency for ActionSlot
    const linkSet = findComponentSet('Link');
    let linkDefaultVariant = null;
    if (linkSet) {
      for (const child of linkSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const name = child.name || '';
        if (name.includes('Appearance=default') && name.includes('State=default')) {
          linkDefaultVariant = child;
          break;
        }
      }
    }

    // Load text style font
    const bodyInfo = getStyleInfo(TEXT_STYLE_NAME);
    await figma.loadFontAsync(bodyInfo.fontName);

    const components = [];

    for (let ai = 0; ai < APPEARANCES.length; ai++) {
      const appearance = APPEARANCES[ai];
      const capAppearance = appearance.charAt(0).toUpperCase() + appearance.slice(1);

      // Root component — horizontal layout
      const comp = makeComponent({
        name: 'Appearance=' + capAppearance,
        layoutMode: 'HORIZONTAL',
        hugH: true,
        hugV: true,
        width: 480,
        height: 40,
        paddingTop: 8,
        paddingRight: 12,
        paddingBottom: 8,
        paddingLeft: 12,
        itemSpacing: 12,
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: 'CENTER',
      });
      comp.x = 0;
      comp.y = ai * 80;
      comp.clipsContent = false;

      // Set placeholder fill color
      const pc = PLACEHOLDER_COLORS[appearance] || PLACEHOLDER_COLORS.announcement;
      comp.fills = [{ type: 'SOLID', color: pc }];

      // Bind fill token
      const fillAlias = ALIASES['alert/' + appearance + '/fill'];
      if (fillAlias) bindFill(comp, 'alert/' + appearance + '/fill');

      // Bind padding + gap tokens
      bindSpacing(comp, 'paddingTop', 'space-2');
      bindSpacing(comp, 'paddingBottom', 'space-2');
      bindSpacing(comp, 'paddingLeft', 'space-3');
      bindSpacing(comp, 'paddingRight', 'space-3');
      bindSpacing(comp, 'itemSpacing', 'space-3');

      // LeadingIcon — Lucide icon instance
      const iconName = ICON_NAMES[appearance];
      const iconComp = iconName ? findComponent(iconName) : null;
      if (iconComp) {
        const iconInst = makeInstance(iconComp, comp);
        iconInst.name = 'LeadingIcon';
        iconInst.resize(ICON_SIZE, ICON_SIZE);
        clearFill(iconInst);
        iconInst.layoutSizingHorizontal = 'FIXED';
        iconInst.layoutSizingVertical = 'FIXED';

        // Bind icon stroke color on vector child
        const iconAlias = ALIASES['alert/' + appearance + '/icon'];
        if (iconAlias) {
          const vec = findVectorChild(iconInst);
          if (vec) {
            setStroke(vec, 2, 'alert/' + appearance + '/icon');
          }
        }
      }

      // Content text node
      const contentText = figma.createText();
      contentText.name = 'Content';
      comp.appendChild(contentText);
      contentText.textStyleId = bodyInfo.id;
      contentText.characters = 'Alert message';
      contentText.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      contentText.layoutSizingHorizontal = 'FILL';
      contentText.layoutSizingVertical = 'HUG';
      _n++;

      // Bind text color
      const textAlias = ALIASES['alert/' + appearance + '/text'];
      if (textAlias) bindFill(contentText, 'alert/' + appearance + '/text');

      // ActionSlot — Link instance
      const actionFrame = makeFrame({
        parent: comp,
        name: 'ActionSlot',
        width: 60,
        height: 20,
        layoutMode: 'HORIZONTAL',
        paddingTop: 0,
        paddingRight: 0,
        paddingBottom: 0,
        paddingLeft: 0,
        itemSpacing: 0,
        noFill: true,
      });
      actionFrame.clipsContent = false;
      actionFrame.layoutSizingHorizontal = 'HUG';
      actionFrame.layoutSizingVertical = 'HUG';

      if (linkDefaultVariant) {
        const linkInst = makeInstance(linkDefaultVariant, actionFrame);
        linkInst.name = 'ActionLink';
      }

      // Add component properties
      const contentPropId = addProperty(comp, 'Content', 'TEXT', 'Alert message');
      const showLeadingPropId = addProperty(comp, 'Show Leading', 'BOOLEAN', true);
      const showActionPropId = addProperty(comp, 'Show Action', 'BOOLEAN', true);

      // Bind properties to child nodes
      for (const child of comp.children) {
        if (child.name === 'Content') {
          setReference(child, 'characters', contentPropId);
        }
        if (child.name === 'LeadingIcon') {
          setReference(child, 'visible', showLeadingPropId);
        }
        if (child.name === 'ActionSlot') {
          setReference(child, 'visible', showActionPropId);
        }
      }

      components.push(comp);
    }

    // Combine as component set
    const set = combineVariants(components, 'Alert');

    // GRID layout with space-4 token binding
    applyGrid(set, APPEARANCES.length, 32);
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
