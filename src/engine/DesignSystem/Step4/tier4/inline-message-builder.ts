/**
 * @file InlineMessage composite component-set script generator for Tier 4
 * @module engine/step4/tier4/inline-message-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/inline-message-tokens.json.
 * Structure: TriggerRow (Icon + Title + SecondaryText) + ContentSlot (styled frame).
 * 5 appearances x 3 summaryModes x 2 states = 30 variants.
 * Icon per appearance: Lucide (wifi, circle-check, info, triangle-alert, circle-x).
 * BOOLEAN: Show Title, Show SecondaryText, Show Content.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import inlineMessageTokensJson from '../../../../../Library/Component Tokens/Tier-4/inline-message-tokens.json'

interface InlineMessageTokenMap {
  readonly componentKey: string
  readonly class: string
  readonly leadingIcon: {
    readonly icons: Readonly<Record<string, string>>
  }
  readonly aliases: Readonly<Record<string, string>>
  readonly appearances: readonly string[]
  readonly summaryModes: readonly string[]
  readonly states: readonly string[]
}

const imTokens = inlineMessageTokensJson as unknown as InlineMessageTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(imTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('space-2')
  tokens.add('space-4')
  tokens.add('corner-sm')
  tokens.add('border-width-thin')
  return [...tokens]
}

export function generateInlineMessageScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    var APPEARANCES = ${JSON.stringify(imTokens.appearances)};
    var SUMMARY_MODES = ${JSON.stringify(imTokens.summaryModes)};
    var STATES = ${JSON.stringify(imTokens.states)};
    var ICON_MAP = ${JSON.stringify(imTokens.leadingIcon.icons)};
    var ALIASES = ${JSON.stringify(imTokens.aliases)};

    // Helper: capitalize
    function capitalize(s) {
      return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // Helper: format summaryMode for variant name (title-only -> Title Only)
    function formatSummaryMode(mode) {
      return mode.split('-').map(capitalize).join(' ');
    }

    // Phase 0: Resolve Lucide icon components per appearance
    var iconComps = {};
    for (var app of APPEARANCES) {
      var iconName = ICON_MAP[app];
      if (iconName) {
        var comp = findComponent(iconName);
        if (comp) iconComps[app] = comp;
      }
    }

    // Load fonts
    var bodyInfo = getStyleInfo('B3 Regular');
    await figma.loadFontAsync(bodyInfo.fontName);
    var titleStyleName = 'B3 Regular';
    var titleInfo = getStyleInfo(titleStyleName);

    // Phase 1: Build all 30 variants
    var components = [];

    for (var ai = 0; ai < APPEARANCES.length; ai++) {
      var appearance = APPEARANCES[ai];
      var capApp = capitalize(appearance);
      var iconTokenKey = 'inline-message/' + appearance + '/icon';

      for (var mi = 0; mi < SUMMARY_MODES.length; mi++) {
        var summaryMode = SUMMARY_MODES[mi];
        var fmtMode = formatSummaryMode(summaryMode);
        var showTitle = summaryMode !== 'secondary-only';
        var showSecondary = summaryMode !== 'title-only';

        for (var si = 0; si < STATES.length; si++) {
          var state = STATES[si];
          var capState = capitalize(state);
          var isOpen = state === 'open';

          // Root component — vertical layout
          var root = makeComponent({
            name: 'Appearance=' + capApp + ', Summary Mode=' + fmtMode + ', State=' + capState,
            layoutMode: 'VERTICAL',
            hugH: true,
            hugV: true,
            width: 320,
            height: 100,
            paddingTop: 0,
            paddingRight: 0,
            paddingBottom: 0,
            paddingLeft: 0,
            itemSpacing: 0,
            primaryAxisAlignItems: 'MIN',
            counterAxisAlignItems: 'MIN',
            noFill: true,
          });
          root.x = (mi * STATES.length + si) * 360;
          root.y = ai * 160;
          root.clipsContent = false;

          // ── TriggerRow: Icon + Title + SecondaryText ─────────
          var triggerRow = makeFrame({
            parent: root,
            name: 'TriggerRow',
            width: 300,
            height: 24,
            layoutMode: 'HORIZONTAL',
            primaryAxisAlignItems: 'MIN',
            counterAxisAlignItems: 'CENTER',
            paddingTop: 0,
            paddingRight: 0,
            paddingBottom: 0,
            paddingLeft: 0,
            itemSpacing: 8,
            noFill: true,
          });
          triggerRow.clipsContent = false;
          triggerRow.layoutSizingHorizontal = 'HUG';
          triggerRow.layoutSizingVertical = 'HUG';
          bindSpacing(triggerRow, 'itemSpacing', 'space-2');

          // Icon (Lucide instance per appearance)
          var iconComp = iconComps[appearance];
          if (iconComp) {
            var iconInst = makeInstance(iconComp, triggerRow);
            iconInst.name = 'Icon';
            iconInst.resize(16, 16);
            clearFill(iconInst);
            iconInst.layoutSizingHorizontal = 'FIXED';
            iconInst.layoutSizingVertical = 'FIXED';
            var vec = findVectorChild(iconInst);
            if (vec) {
              setStroke(vec, 2, iconTokenKey);
            }
          }

          // TextStack: vertical stack of Title + SecondaryText
          var textStack = makeFrame({
            parent: triggerRow,
            name: 'TextStack',
            width: 200,
            height: 40,
            layoutMode: 'VERTICAL',
            primaryAxisAlignItems: 'MIN',
            counterAxisAlignItems: 'MIN',
            paddingTop: 0,
            paddingRight: 0,
            paddingBottom: 0,
            paddingLeft: 0,
            itemSpacing: 0,
            noFill: true,
          });
          textStack.clipsContent = false;
          textStack.layoutSizingHorizontal = 'HUG';
          textStack.layoutSizingVertical = 'HUG';

          // Title text
          var titleText = figma.createText();
          titleText.name = 'Title';
          textStack.appendChild(titleText);
          titleText.textStyleId = titleInfo.id;
          titleText.characters = 'Access your account';
          titleText.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(titleText, 'inline-message/title');
          titleText.layoutSizingHorizontal = 'HUG';
          _n++;

          // SecondaryText
          var secondaryText = figma.createText();
          secondaryText.name = 'SecondaryText';
          textStack.appendChild(secondaryText);
          secondaryText.textStyleId = bodyInfo.id;
          secondaryText.characters = 'Log in to see your information';
          secondaryText.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
          bindFill(secondaryText, 'inline-message/secondary-text');
          secondaryText.layoutSizingHorizontal = 'HUG';
          _n++;

          // Visibility per summaryMode
          if (!showTitle) titleText.visible = false;
          if (!showSecondary) secondaryText.visible = false;

          // ── ContentSlot: styled frame for user content ──────
          var contentSlot = makeFrame({
            parent: root,
            name: 'ContentSlot',
            width: 280,
            height: 60,
            layoutMode: 'VERTICAL',
            primaryAxisAlignItems: 'CENTER',
            counterAxisAlignItems: 'CENTER',
            paddingTop: 16,
            paddingRight: 16,
            paddingBottom: 16,
            paddingLeft: 16,
            itemSpacing: 8,
          });
          contentSlot.clipsContent = false;
          contentSlot.layoutSizingHorizontal = 'FILL';
          contentSlot.layoutSizingVertical = 'HUG';

          // ContentSlot fill + border + radius
          contentSlot.fills = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
          bindFill(contentSlot, 'inline-message/popup/fill');
          contentSlot.cornerRadius = 4;
          bindCornerRadius(contentSlot, 'corner-sm');

          // ContentSlot padding + spacing tokens
          bindSpacing(contentSlot, 'paddingTop', 'space-4');
          bindSpacing(contentSlot, 'paddingRight', 'space-4');
          bindSpacing(contentSlot, 'paddingBottom', 'space-4');
          bindSpacing(contentSlot, 'paddingLeft', 'space-4');
          bindSpacing(contentSlot, 'itemSpacing', 'space-2');

          // Placeholder content text
          var placeholderText = figma.createText();
          placeholderText.name = 'ContentText';
          contentSlot.appendChild(placeholderText);
          placeholderText.textStyleId = bodyInfo.id;
          placeholderText.characters = 'Content goes here';
          placeholderText.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
          bindFill(placeholderText, 'inline-message/title');
          placeholderText.layoutSizingHorizontal = 'HUG';
          _n++;

          // Visibility per state: closed hides content
          if (!isOpen) contentSlot.visible = false;

          // ── BOOLEAN component properties ─────────────────────
          var showTitlePropId = addProperty(root, 'Show Title', 'BOOLEAN', showTitle);
          var showSecondaryPropId = addProperty(root, 'Show SecondaryText', 'BOOLEAN', showSecondary);
          var showContentPropId = addProperty(root, 'Show Content', 'BOOLEAN', isOpen);

          // Bind visibility references
          setReference(titleText, 'visible', showTitlePropId);
          setReference(secondaryText, 'visible', showSecondaryPropId);
          setReference(contentSlot, 'visible', showContentPropId);

          components.push(root);
        }
      }
    }

    // Phase 2: Combine as component set
    var set = combineVariants(components, 'InlineMessage');

    // Phase 3: GRID layout — 6 columns (3 modes x 2 states) x 5 rows (appearances)
    var COLS = SUMMARY_MODES.length * STATES.length;
    applyGrid(set, COLS, 32);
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
