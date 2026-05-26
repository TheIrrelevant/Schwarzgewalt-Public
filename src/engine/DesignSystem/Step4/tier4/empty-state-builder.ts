/**
 * @file EmptyState composite component-set script generator for Tier 4
 * @module engine/step4/tier4/empty-state-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * 5 types (no-action/primary/primary-secondary/primary-secondary-accent/loading)
 * x 2 Show Media (true/false) = 10 variants.
 * Composite: Button (ACT1/ACT2/ACT3 per type), Spinner (loading type).
 * BOOLEAN: Show Media, Show Actions, Show Spinner.
 * TEXT: Header, Description.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

function collectTokenNames(): string[] {
  return [
    'color-dark',
    'neutral-700',
    'neutral-200',
    'corner-md',
    'space-2',
    'space-4',
    'space-6',
    'space-8',
  ]
}

export function generateEmptyStateScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const TYPES = ['no-action', 'primary', 'primary-secondary', 'primary-secondary-accent', 'loading'];
    const SHOW_MEDIA_VALUES = [true, false];

    function typeLabel(t) {
      return t.split('-').map(function(p) { return p.charAt(0).toUpperCase() + p.slice(1); }).join('-');
    }

    // Phase 0: Resolve dependencies
    const buttonSet = findComponentSet('Button');
    const spinnerSet = findComponentSet('Spinner');

    // Resolve Button variants by appearance
    function findButtonVariant(appearance) {
      if (!buttonSet) return null;
      for (const child of buttonSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Appearance=' + appearance) && n.includes('Size=md') && n.includes('State=default') && n.includes('Outline=false')) {
          return child;
        }
      }
      for (const child of buttonSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Appearance=' + appearance) && n.includes('Size=md') && n.includes('State=default')) {
          return child;
        }
      }
      return null;
    }

    const buttonPrimary = findButtonVariant('primary');
    const buttonDefault = findButtonVariant('default');

    // Resolve Spinner (first variant or standalone component)
    let spinnerVariant = null;
    if (spinnerSet) {
      for (const child of spinnerSet.children) {
        if (child.type === 'COMPONENT') { spinnerVariant = child; break; }
      }
    } else {
      spinnerVariant = findComponent('Spinner');
    }

    // Load fonts
    const headerStyleInfo = getStyleInfo('H4 Headline');
    const descStyleInfo = getStyleInfo('B3 Regular');
    await figma.loadFontAsync(headerStyleInfo.fontName);
    await figma.loadFontAsync(descStyleInfo.fontName);

    // Helper: hide leading/trailing icons on a button instance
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

    const components = [];

    for (let ti = 0; ti < TYPES.length; ti++) {
      const type = TYPES[ti];
      const capType = typeLabel(type);
      const hasActions = type !== 'no-action' && type !== 'loading';
      const isLoading = type === 'loading';

      for (let mi = 0; mi < SHOW_MEDIA_VALUES.length; mi++) {
        const showMedia = SHOW_MEDIA_VALUES[mi];

        // Root component — vertical, centered
        const comp = makeComponent({
          name: 'Type=' + capType + ', Show Media=' + showMedia,
          layoutMode: 'VERTICAL',
          hugH: true,
          hugV: true,
          width: 400,
          height: 400,
          paddingTop: 32,
          paddingRight: 32,
          paddingBottom: 32,
          paddingLeft: 32,
          itemSpacing: 16,
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          noFill: true,
        });
        comp.x = mi * 500;
        comp.y = ti * 500;
        comp.clipsContent = false;

        // Bind root spacing
        bindSpacing(comp, 'paddingTop', 'space-8');
        bindSpacing(comp, 'paddingRight', 'space-8');
        bindSpacing(comp, 'paddingBottom', 'space-8');
        bindSpacing(comp, 'paddingLeft', 'space-8');
        bindSpacing(comp, 'itemSpacing', 'space-6');

        // ── Media placeholder ──────────────────────────────────
        const media = makeFrame({
          parent: comp,
          name: 'Media',
          width: 160,
          height: 160,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 0,
        });
        media.layoutSizingHorizontal = 'FIXED';
        media.layoutSizingVertical = 'FIXED';
        media.clipsContent = false;
        media.fills = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
        bindFill(media, 'neutral-200');
        media.cornerRadius = 12;
        bindCornerRadius(media, 'corner-md');

        if (!showMedia) {
          media.visible = false;
        }

        // ── Header text ────────────────────────────────────────
        const headerText = figma.createText();
        headerText.name = 'Header';
        comp.appendChild(headerText);
        headerText.textStyleId = headerStyleInfo.id;
        headerText.characters = 'No items yet';
        headerText.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
        headerText.textAlignHorizontal = 'CENTER';
        headerText.layoutSizingHorizontal = 'HUG';
        headerText.layoutSizingVertical = 'HUG';
        bindFill(headerText, 'color-dark');
        _n++;

        // ── Description text ───────────────────────────────────
        const descText = figma.createText();
        descText.name = 'Description';
        comp.appendChild(descText);
        descText.textStyleId = descStyleInfo.id;
        descText.characters = 'Create your first item to get started.';
        descText.fills = [{ type: 'SOLID', color: { r: 0.7, g: 0.7, b: 0.7 } }];
        descText.textAlignHorizontal = 'CENTER';
        descText.layoutSizingHorizontal = 'HUG';
        descText.layoutSizingVertical = 'HUG';
        bindFill(descText, 'neutral-700');
        _n++;

        // ── Actions container ──────────────────────────────────
        const actionsFrame = makeFrame({
          parent: comp,
          name: 'Actions',
          width: 300,
          height: 40,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 8,
          noFill: true,
        });
        actionsFrame.clipsContent = false;
        actionsFrame.layoutSizingHorizontal = 'HUG';
        actionsFrame.layoutSizingVertical = 'HUG';
        bindSpacing(actionsFrame, 'itemSpacing', 'space-2');

        // ACT1: primary button
        if (hasActions && buttonPrimary) {
          const act1 = makeInstance(buttonPrimary, actionsFrame);
          act1.name = 'ACT1';
          hideButtonIcons(act1);
        }

        // ACT2: default button
        if ((type === 'primary-secondary' || type === 'primary-secondary-accent') && buttonDefault) {
          const act2 = makeInstance(buttonDefault, actionsFrame);
          act2.name = 'ACT2';
          hideButtonIcons(act2);
        }

        // ACT3: default button
        if (type === 'primary-secondary-accent' && buttonDefault) {
          const act3 = makeInstance(buttonDefault, actionsFrame);
          act3.name = 'ACT3';
          hideButtonIcons(act3);
        }

        if (!hasActions) {
          actionsFrame.visible = false;
        }

        // ── Spinner slot ───────────────────────────────────────
        const spinnerFrame = makeFrame({
          parent: comp,
          name: 'Spinner',
          width: 24,
          height: 24,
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
        spinnerFrame.clipsContent = false;
        spinnerFrame.layoutSizingHorizontal = 'HUG';
        spinnerFrame.layoutSizingVertical = 'HUG';

        if (isLoading && spinnerVariant) {
          const spinnerInst = makeInstance(spinnerVariant, spinnerFrame);
          spinnerInst.name = 'SpinnerIcon';
        }

        if (!isLoading) {
          spinnerFrame.visible = false;
        }

        // ── Component properties ───────────────────────────────
        const headerPropId = addProperty(comp, 'Header', 'TEXT', 'No items yet');
        const descPropId = addProperty(comp, 'Description', 'TEXT', 'Create your first item to get started.');
        const showMediaPropId = addProperty(comp, 'Show Media', 'BOOLEAN', showMedia);
        const showActionsPropId = addProperty(comp, 'Show Actions', 'BOOLEAN', hasActions);
        const showSpinnerPropId = addProperty(comp, 'Show Spinner', 'BOOLEAN', isLoading);

        // Bind references
        for (const child of comp.children) {
          if (child.name === 'Header' && child.type === 'TEXT') {
            setReference(child, 'characters', headerPropId);
          }
          if (child.name === 'Description' && child.type === 'TEXT') {
            setReference(child, 'characters', descPropId);
          }
          if (child.name === 'Media') {
            setReference(child, 'visible', showMediaPropId);
          }
          if (child.name === 'Actions') {
            setReference(child, 'visible', showActionsPropId);
          }
          if (child.name === 'Spinner') {
            setReference(child, 'visible', showSpinnerPropId);
          }
        }

        components.push(comp);
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'EmptyState');

    // GRID layout: 2 columns (showMedia) x 5 rows (types)
    applyGrid(set, SHOW_MEDIA_VALUES.length, 32);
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
