/**
 * @file Popover composite component-set script generator for Tier 4
 * @module engine/step4/tier4/popover-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/popover-tokens.json.
 * Composite: Trigger (Button instance) + Surface (styled overlay with Content frame).
 * Position (top/bottom/left/right) x State (closed/open) = 8 variants.
 * Closed: Surface hidden via BOOLEAN Show Surface property.
 * Open: Surface visible with neutral-900 fill, border, shadow, corner-md.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import popoverTokensJson from '../../../../../Library/Component Tokens/Tier-4/popover-tokens.json'

interface PopoverTokenMap {
  readonly componentKey: string
  readonly aliases: Readonly<Record<string, string>>
  readonly sizes: Readonly<Record<string, unknown>>
}

const popoverTokens = popoverTokensJson as unknown as PopoverTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(popoverTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('space-1')
  tokens.add('space-2')
  tokens.add('space-3')
  tokens.add('space-4')
  tokens.add('corner-md')
  tokens.add('border-width-thin')
  return [...tokens]
}

export function generatePopoverScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    var POSITIONS = ['top', 'bottom', 'left', 'right'];
    var STATES = ['closed', 'open'];

    // Layout direction per position: surface placement relative to trigger
    var LAYOUT_CONFIG = {
      top:    { layoutMode: 'VERTICAL',   surfaceFirst: true },
      bottom: { layoutMode: 'VERTICAL',   surfaceFirst: false },
      left:   { layoutMode: 'HORIZONTAL', surfaceFirst: true },
      right:  { layoutMode: 'HORIZONTAL', surfaceFirst: false },
    };

    var SURFACE_WIDTH = 240;
    var SURFACE_HEIGHT = 120;

    // Phase 0: Resolve Button dependency (trigger)
    var buttonSet = findComponentSet('Button');
    if (!buttonSet) throw new Error('Button component set not found — build Tier 1 first');

    // Find Button variants: primary/sm/default with outline=false (closed) and outline=true (open)
    var btnClosed = null;
    var btnOpen = null;
    for (var child of buttonSet.children) {
      if (child.type !== 'COMPONENT') continue;
      var n = child.name || '';
      if (n.includes('Appearance=primary') && n.includes('Size=sm') && n.includes('State=default')) {
        if (n.includes('Outline=false') && !btnClosed) btnClosed = child;
        if (n.includes('Outline=true') && !btnOpen) btnOpen = child;
      }
    }

    // Cache Button boolean property keys for hiding icons
    var btnPropDefs = buttonSet.componentPropertyDefinitions || {};
    var btnHideProps = {};
    for (var bk of Object.keys(btnPropDefs)) {
      if (btnPropDefs[bk].type === 'BOOLEAN' && (bk.toLowerCase().includes('leading') || bk.toLowerCase().includes('trailing'))) {
        btnHideProps[bk] = false;
      }
    }

    // Load fonts for content placeholder text
    var bodyInfo = getStyleInfo('B3 Regular');
    await figma.loadFontAsync(bodyInfo.fontName);

    // Helper: capitalize
    function capitalize(s) {
      return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // Phase 1: Build all 8 variants
    var components = [];

    for (var pi = 0; pi < POSITIONS.length; pi++) {
      var position = POSITIONS[pi];
      var config = LAYOUT_CONFIG[position];

      for (var si = 0; si < STATES.length; si++) {
        var state = STATES[si];
        var isOpen = state === 'open';

        // Root component — layout depends on position
        var comp = makeComponent({
          name: 'Position=' + capitalize(position) + ', State=' + capitalize(state),
          layoutMode: config.layoutMode,
          hugH: true,
          hugV: true,
          width: 400,
          height: 200,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 8,
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
          noFill: true,
        });
        comp.x = pi * 500;
        comp.y = si * 250;
        comp.clipsContent = false;
        bindSpacing(comp, 'itemSpacing', 'space-1');

        // ── Trigger frame (contains Button instance) ──────────
        var triggerFrame = makeFrame({
          parent: null,
          name: 'Trigger',
          width: 120,
          height: 36,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 0,
          noFill: true,
        });
        triggerFrame.clipsContent = false;
        triggerFrame.layoutSizingHorizontal = 'HUG';
        triggerFrame.layoutSizingVertical = 'HUG';

        // Button instance: closed=filled, open=outline
        var btnVariant = isOpen ? (btnOpen || btnClosed) : btnClosed;
        if (btnVariant) {
          var btnInst = makeInstance(btnVariant, triggerFrame);
          btnInst.name = 'TriggerButton';
          // Hide leading/trailing icons
          if (Object.keys(btnHideProps).length > 0) {
            try { btnInst.setProperties(btnHideProps); } catch(e) {}
          }
        }

        // ── Surface frame (styled overlay) ────────────────────
        var surfaceFrame = makeFrame({
          parent: null,
          name: 'Surface',
          width: SURFACE_WIDTH,
          height: SURFACE_HEIGHT,
          layoutMode: 'VERTICAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
          paddingTop: 12,
          paddingRight: 12,
          paddingBottom: 12,
          paddingLeft: 12,
          itemSpacing: 8,
        });
        surfaceFrame.clipsContent = false;
        surfaceFrame.layoutSizingHorizontal = 'HUG';
        surfaceFrame.layoutSizingVertical = 'HUG';

        // Surface fill (neutral-900)
        surfaceFrame.fills = [{ type: 'SOLID', color: { r: 0.086, g: 0.102, b: 0.114 } }];
        bindFill(surfaceFrame, 'popover/surface-fill');

        // Surface corner radius
        surfaceFrame.cornerRadius = 8;
        bindCornerRadius(surfaceFrame, 'corner-md');

        // Surface padding tokens
        bindSpacing(surfaceFrame, 'paddingTop', 'space-3');
        bindSpacing(surfaceFrame, 'paddingRight', 'space-3');
        bindSpacing(surfaceFrame, 'paddingBottom', 'space-3');
        bindSpacing(surfaceFrame, 'paddingLeft', 'space-3');
        bindSpacing(surfaceFrame, 'itemSpacing', 'space-2');

        // Surface shadow (elevation overlay)
        surfaceFrame.effects = [
          {
            type: 'DROP_SHADOW',
            color: { r: 0, g: 0, b: 0, a: 0.16 },
            offset: { x: 0, y: 4 },
            radius: 12,
            spread: 0,
            visible: true,
            blendMode: 'NORMAL',
          },
          {
            type: 'DROP_SHADOW',
            color: { r: 0, g: 0, b: 0, a: 0.08 },
            offset: { x: 0, y: 0 },
            radius: 2,
            spread: 0,
            visible: true,
            blendMode: 'NORMAL',
          },
        ];

        // Content frame inside surface
        var contentFrame = makeFrame({
          parent: surfaceFrame,
          name: 'Content',
          width: 200,
          height: 80,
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
        contentFrame.clipsContent = false;
        contentFrame.layoutSizingHorizontal = 'HUG';
        contentFrame.layoutSizingVertical = 'HUG';

        // Placeholder content text
        var placeholderText = figma.createText();
        placeholderText.name = 'PlaceholderContent';
        contentFrame.appendChild(placeholderText);
        placeholderText.textStyleId = bodyInfo.id;
        placeholderText.characters = 'Popover content';
        placeholderText.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
        placeholderText.layoutSizingHorizontal = 'HUG';
        _n++;

        // ── Append in correct order based on position ─────────
        if (config.surfaceFirst) {
          comp.appendChild(surfaceFrame);
          comp.appendChild(triggerFrame);
        } else {
          comp.appendChild(triggerFrame);
          comp.appendChild(surfaceFrame);
        }

        // ── Visibility: closed state hides surface ────────────
        if (!isOpen) {
          surfaceFrame.visible = false;
        }

        // Add Show Surface BOOLEAN property
        var showSurfacePropId = addProperty(comp, 'Show Surface', 'BOOLEAN', isOpen);
        setReference(surfaceFrame, 'visible', showSurfacePropId);

        components.push(comp);
      }
    }

    // Phase 2: Combine as component set
    var set = combineVariants(components, 'Popover');

    // Phase 3: GRID layout — 2 columns (states) x 4 rows (positions)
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
