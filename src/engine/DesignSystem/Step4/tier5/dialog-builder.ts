/**
 * @file Dialog composite component-set script generator for Tier 5
 * @module engine/step4/tier5/dialog-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Popover-dependent modal dialog.
 * 3 Emphasis (default/warning/danger) x 2 Show Footer (true/false) = 6 variants.
 * Composite: Popover (surface), Button (cancel + accept per emphasis),
 * IconButton (close with X icon), Lucide icons per emphasis.
 * Header: TitleGroup (LeadingIcon + Title) + CloseSlot.
 * Body: description text.
 * Footer (conditional): CancelSlot + PrimarySlot.
 * BOOLEAN: Show Footer. TEXT: Title, Body.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

function collectTokenNames(): string[] {
  return [
    'color-dark',
    'neutral-700',
    'neutral-900',
    'neutral-300',
    'neutral-100',
    'warning-500',
    'error-500',
    'space-1',
    'space-4',
    'border-width-thick',
  ]
}

export function generateDialogScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const EMPHASIS_VALUES = ['default', 'warning', 'danger'];
    const SHOW_FOOTER_VALUES = [true, false];

    const EMPHASIS_ICON = {
      'default': 'info',
      'warning': 'triangle-alert',
      'danger': 'circle-alert',
    };

    const EMPHASIS_TITLE_TOKEN = {
      'default': 'color-dark',
      'warning': 'warning-500',
      'danger': 'error-500',
    };

    const EMPHASIS_ACCEPT_APPEARANCE = {
      'default': 'success',
      'warning': 'warning',
      'danger': 'danger',
    };

    // Phase 0: Resolve dependencies
    const buttonSet = findComponentSet('Button');
    const iconButtonSet = findComponentSet('IconButton');

    // Resolve IconButton (subtle, square, sm, default) for close button
    let closeVariant = null;
    if (iconButtonSet) {
      for (const child of iconButtonSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Appearance=subtle') && n.includes('Shape=square') && n.includes('Size=sm') && n.includes('State=default')) {
          closeVariant = child;
          break;
        }
      }
    }

    // Resolve X icon for close button
    const xIcon = findComponent('x');

    // Resolve cancel button (subtle, sm, default)
    let cancelVariant = null;
    if (buttonSet) {
      for (const child of buttonSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Appearance=subtle') && n.includes('Size=sm') && n.includes('State=default') && n.includes('Outline=false')) {
          cancelVariant = child;
          break;
        }
      }
    }

    // Resolve accept button per emphasis
    function findButtonByAppearance(appearance) {
      if (!buttonSet) return null;
      for (const child of buttonSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Appearance=' + appearance) && n.includes('Size=sm') && n.includes('State=default') && n.includes('Outline=false')) {
          return child;
        }
      }
      return null;
    }

    const acceptByEmphasis = {
      'default': findButtonByAppearance('success'),
      'warning': findButtonByAppearance('warning'),
      'danger': findButtonByAppearance('danger'),
    };

    // Resolve emphasis-specific Lucide icons
    const iconByEmphasis = {
      'default': findComponent('info'),
      'warning': findComponent('triangle-alert'),
      'danger': findComponent('circle-alert'),
    };

    // Helper: hide leading/trailing icons on button instance
    function hideButtonIcons(btnInst) {
      if (!buttonSet) return;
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

    // Helper: set button label text
    function setButtonLabel(btnInst, label) {
      const textNodes = btnInst.findAll(function(n) { return n.type === 'TEXT'; });
      if (textNodes.length > 0) {
        textNodes[0].characters = label;
      }
    }

    // Load fonts
    const titleStyleInfo = getStyleInfo('H5 Headline');
    const bodyStyleInfo = getStyleInfo('B3 Regular');
    await figma.loadFontAsync(titleStyleInfo.fontName);
    await figma.loadFontAsync(bodyStyleInfo.fontName);

    const components = [];

    for (let ei = 0; ei < EMPHASIS_VALUES.length; ei++) {
      const emphasis = EMPHASIS_VALUES[ei];
      const capEmphasis = emphasis.charAt(0).toUpperCase() + emphasis.slice(1);

      for (let fi = 0; fi < SHOW_FOOTER_VALUES.length; fi++) {
        const showFooter = SHOW_FOOTER_VALUES[fi];

        // Root component — vertical, fixed width for proper text wrap
        const comp = makeComponent({
          name: 'Emphasis=' + capEmphasis + ', Show Footer=' + showFooter,
          layoutMode: 'VERTICAL',
          hugV: true,
          width: 480,
          height: 300,
          paddingTop: 16,
          paddingRight: 16,
          paddingBottom: 16,
          paddingLeft: 16,
          itemSpacing: 16,
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
        });
        comp.layoutSizingHorizontal = 'FIXED';
        comp.x = fi * 560;
        comp.y = ei * 350;
        comp.clipsContent = false;

        // Surface fill + border
        comp.fills = [{ type: 'SOLID', color: { r: 0.07, g: 0.07, b: 0.07 } }];
        bindFill(comp, 'neutral-900');
        comp.cornerRadius = 8;
        setStroke(comp, 1, 'neutral-300');

        // Bind padding + gap
        bindSpacing(comp, 'paddingTop', 'space-4');
        bindSpacing(comp, 'paddingRight', 'space-4');
        bindSpacing(comp, 'paddingBottom', 'space-4');
        bindSpacing(comp, 'paddingLeft', 'space-4');
        bindSpacing(comp, 'itemSpacing', 'space-4');

        // ── Header ─────────────────────────────────────────────
        const header = makeFrame({
          parent: comp,
          name: 'Header',
          width: 480,
          height: 40,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'SPACE_BETWEEN',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 4,
          noFill: true,
        });
        header.clipsContent = false;
        header.layoutSizingHorizontal = 'FILL';
        header.layoutSizingVertical = 'HUG';
        bindSpacing(header, 'itemSpacing', 'space-1');

        // TitleGroup (icon + title)
        const titleGroup = makeFrame({
          parent: header,
          name: 'TitleGroup',
          width: 300,
          height: 30,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 4,
          noFill: true,
        });
        titleGroup.clipsContent = false;
        titleGroup.layoutSizingHorizontal = 'FILL';
        titleGroup.layoutSizingVertical = 'HUG';
        bindSpacing(titleGroup, 'itemSpacing', 'space-1');

        // LeadingIcon
        const emphasisIconComp = iconByEmphasis[emphasis];
        if (emphasisIconComp) {
          const iconInst = makeInstance(emphasisIconComp, titleGroup);
          iconInst.name = 'LeadingIcon';
          iconInst.resize(20, 20);
          clearFill(iconInst);
          iconInst.layoutSizingHorizontal = 'FIXED';
          iconInst.layoutSizingVertical = 'FIXED';
          const vec = findVectorChild(iconInst);
          if (vec) {
            setStroke(vec, 2, EMPHASIS_TITLE_TOKEN[emphasis]);
            bindSpacing(vec, 'strokeWeight', 'border-width-thick');
          }
        }

        // Title text
        const titleText = figma.createText();
        titleText.name = 'Title';
        titleGroup.appendChild(titleText);
        titleText.textStyleId = titleStyleInfo.id;
        titleText.characters = 'Dialog Title';
        titleText.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
        titleText.layoutSizingHorizontal = 'FILL';
        titleText.layoutSizingVertical = 'HUG';
        bindFill(titleText, EMPHASIS_TITLE_TOKEN[emphasis]);
        _n++;

        // CloseSlot (IconButton with X icon)
        if (closeVariant) {
          const closeInst = makeInstance(closeVariant, header);
          closeInst.name = 'CloseSlot';
          // Swap icon to X
          if (xIcon) {
            const iconChildren = closeInst.findAll(function(n) { return n.type === 'INSTANCE'; });
            if (iconChildren.length > 0) {
              try { iconChildren[0].swapComponent(xIcon); } catch(e) {}
            }
          }
        }

        // ── Body ───────────────────────────────────────────────
        const body = makeFrame({
          parent: comp,
          name: 'Body',
          width: 480,
          height: 60,
          layoutMode: 'VERTICAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'MIN',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 4,
          noFill: true,
        });
        body.clipsContent = false;
        body.layoutSizingHorizontal = 'FILL';
        body.layoutSizingVertical = 'HUG';
        bindSpacing(body, 'itemSpacing', 'space-1');

        const bodyText = figma.createText();
        bodyText.name = 'BodyText';
        body.appendChild(bodyText);
        bodyText.textStyleId = bodyStyleInfo.id;
        bodyText.characters = 'Duplicating this page will make it a child page of Search - user exploration, in the Search & Smarts space.';
        bodyText.fills = [{ type: 'SOLID', color: { r: 0.7, g: 0.7, b: 0.7 } }];
        bodyText.layoutSizingHorizontal = 'FILL';
        bodyText.layoutSizingVertical = 'HUG';
        bindFill(bodyText, 'neutral-700');
        _n++;

        // ── Footer (conditional) ───────────────────────────────
        const footer = makeFrame({
          parent: comp,
          name: 'Footer',
          width: 480,
          height: 36,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MAX',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 4,
          noFill: true,
        });
        footer.clipsContent = false;
        footer.layoutSizingHorizontal = 'FILL';
        footer.layoutSizingVertical = 'HUG';
        bindSpacing(footer, 'itemSpacing', 'space-1');

        // CancelSlot
        if (cancelVariant) {
          const cancelInst = makeInstance(cancelVariant, footer);
          cancelInst.name = 'CancelSlot';
          hideButtonIcons(cancelInst);
          await figma.loadFontAsync(bodyStyleInfo.fontName);
          setButtonLabel(cancelInst, 'Cancel');
        }

        // PrimarySlot (emphasis-specific accept button)
        const acceptVariant = acceptByEmphasis[emphasis];
        if (acceptVariant) {
          const acceptInst = makeInstance(acceptVariant, footer);
          acceptInst.name = 'PrimarySlot';
          hideButtonIcons(acceptInst);
          setButtonLabel(acceptInst, 'Accept');
        }

        if (!showFooter) {
          footer.visible = false;
        }

        // ── Component properties ───────────────────────────────
        const titlePropId = addProperty(comp, 'Title', 'TEXT', 'Dialog Title');
        const bodyPropId = addProperty(comp, 'Body', 'TEXT', 'Duplicating this page will make it a child page of Search - user exploration, in the Search & Smarts space.');
        const showFooterPropId = addProperty(comp, 'Show Footer', 'BOOLEAN', showFooter);

        // Bind references
        for (const child of comp.children) {
          if (child.name === 'Header') {
            for (const hChild of child.children) {
              if (hChild.name === 'TitleGroup') {
                for (const tChild of hChild.children) {
                  if (tChild.name === 'Title' && tChild.type === 'TEXT') {
                    setReference(tChild, 'characters', titlePropId);
                  }
                }
              }
            }
          }
          if (child.name === 'Body') {
            for (const bChild of child.children) {
              if (bChild.name === 'BodyText' && bChild.type === 'TEXT') {
                setReference(bChild, 'characters', bodyPropId);
              }
            }
          }
          if (child.name === 'Footer') {
            setReference(child, 'visible', showFooterPropId);
          }
        }

        components.push(comp);
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Dialog');

    // GRID layout: 2 columns (showFooter) x 3 rows (emphasis)
    applyGrid(set, SHOW_FOOTER_VALUES.length, 32);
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
