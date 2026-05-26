/**
 * @file Menu composite component-set script generator for Tier 5
 * @module engine/step4/tier5/menu-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Two sub-components built in a single use_figma call:
 *   1. MenuItem — 4 state variants (default, hovered, focused, disabled)
 *   2. Menu — 2 presentation variants (inline, dropdown)
 *
 * MenuItem is built first as its own component set, then instanced inside Menu.
 * Composite: star icon (Lucide), Divider, Button (dropdown trigger).
 * BOOLEAN: Show Icon (MenuItem). TEXT: Label, Description (MenuItem).
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

function collectTokenNames(): string[] {
  return [
    'color-dark',
    'neutral-300',
    'neutral-400',
    'neutral-500',
    'neutral-600',
    'neutral-700',
    'focus-ring-color',
    'border-width-thick',
    'space-1',
    'space-2',
    'space-4',
    'corner-md',
  ]
}

export function generateMenuScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    // ── Token maps per MenuItem state ──────────────────────────
    const FILL_TOKENS = {
      'default': 'neutral-500',
      'hovered': 'neutral-300',
      'focused': 'neutral-400',
      'disabled': 'neutral-600',
    };
    const LABEL_TOKENS = {
      'default': 'color-dark',
      'hovered': 'color-dark',
      'focused': 'color-dark',
      'disabled': 'neutral-500',
    };
    const DESC_TOKENS = {
      'default': 'neutral-700',
      'hovered': 'neutral-700',
      'focused': 'neutral-700',
      'disabled': 'neutral-500',
    };
    const ICON_TOKENS = {
      'default': 'color-dark',
      'hovered': 'color-dark',
      'focused': 'color-dark',
      'disabled': 'neutral-500',
    };

    const MENU_ITEM_STATES = ['default', 'hovered', 'focused', 'disabled'];

    // ── Phase 0: Resolve dependencies ─────────────────────────
    const starComp = findComponent('star');
    const dividerSet = findComponentSet('Divider');
    const buttonSet = findComponentSet('Button');

    // Resolve Divider horizontal + subtle variant
    let dividerVariant = null;
    if (dividerSet) {
      for (const child of dividerSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Orientation=horizontal') && n.includes('Appearance=subtle')) {
          dividerVariant = child;
          break;
        }
      }
    }

    // Resolve Button default md for dropdown trigger
    let triggerButtonVariant = null;
    if (buttonSet) {
      for (const child of buttonSet.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        if (n.includes('Appearance=default') && n.includes('Size=md') && n.includes('State=default') && n.includes('Outline=false')) {
          triggerButtonVariant = child;
          break;
        }
      }
    }

    // Load fonts
    const b3Info = getStyleInfo('B3 Regular');
    const b4Info = getStyleInfo('B4 Regular');
    await figma.loadFontAsync(b3Info.fontName);
    await figma.loadFontAsync(b4Info.fontName);

    // ── Phase 1: Build MenuItem component set ─────────────────
    const menuItemComps = [];

    for (let si = 0; si < MENU_ITEM_STATES.length; si++) {
      const state = MENU_ITEM_STATES[si];

      const comp = makeComponent({
        name: 'State=' + state,
        layoutMode: 'HORIZONTAL',
        hugH: true,
        hugV: true,
        width: 240,
        height: 36,
        paddingTop: 8,
        paddingRight: 16,
        paddingBottom: 8,
        paddingLeft: 16,
        itemSpacing: 12,
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: 'CENTER',
      });
      comp.x = si * 280;
      comp.y = 0;
      comp.clipsContent = false;

      // Bind fill per state
      comp.fills = [{ type: 'SOLID', color: { r: 0.2, g: 0.2, b: 0.2 } }];
      bindFill(comp, FILL_TOKENS[state]);

      // Bind padding + spacing
      bindSpacing(comp, 'paddingTop', 'space-1');
      bindSpacing(comp, 'paddingBottom', 'space-1');
      bindSpacing(comp, 'paddingLeft', 'space-1');
      bindSpacing(comp, 'paddingRight', 'space-1');
      bindSpacing(comp, 'itemSpacing', 'space-1');

      // ── IconBefore ──────────────────────────────────────────
      const iconBefore = makeFrame({
        parent: comp,
        name: 'IconBefore',
        width: 16,
        height: 16,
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
      iconBefore.clipsContent = false;
      iconBefore.layoutSizingHorizontal = 'FIXED';
      iconBefore.layoutSizingVertical = 'FIXED';

      if (starComp) {
        const iconInst = makeInstance(starComp, iconBefore);
        iconInst.resize(16, 16);
        clearFill(iconInst);
        iconInst.layoutSizingHorizontal = 'FIXED';
        iconInst.layoutSizingVertical = 'FIXED';
        const vec = findVectorChild(iconInst);
        if (vec) {
          setStroke(vec, 2, ICON_TOKENS[state]);
          bindSpacing(vec, 'strokeWeight', 'border-width-thick');
        }
      }

      // ── Content (Label + Description) ───────────────────────
      const content = makeFrame({
        parent: comp,
        name: 'Content',
        width: 160,
        height: 20,
        layoutMode: 'VERTICAL',
        primaryAxisAlignItems: 'MIN',
        counterAxisAlignItems: 'MIN',
        paddingTop: 0,
        paddingRight: 0,
        paddingBottom: 0,
        paddingLeft: 0,
        itemSpacing: 2,
        noFill: true,
      });
      content.clipsContent = false;
      content.layoutSizingHorizontal = 'FILL';
      content.layoutSizingVertical = 'HUG';
      bindSpacing(content, 'itemSpacing', 'space-1');

      // Label
      const label = figma.createText();
      label.name = 'Label';
      content.appendChild(label);
      label.textStyleId = b3Info.id;
      label.characters = 'Menu item';
      label.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      label.layoutSizingHorizontal = 'FILL';
      label.layoutSizingVertical = 'HUG';
      bindFill(label, LABEL_TOKENS[state]);
      _n++;

      // Description
      const desc = figma.createText();
      desc.name = 'Description';
      content.appendChild(desc);
      desc.textStyleId = b4Info.id;
      desc.characters = 'Description text';
      desc.fills = [{ type: 'SOLID', color: { r: 0.7, g: 0.7, b: 0.7 } }];
      desc.layoutSizingHorizontal = 'FILL';
      desc.layoutSizingVertical = 'HUG';
      bindFill(desc, DESC_TOKENS[state]);
      _n++;

      // Focus ring on focused state
      if (state === 'focused') {
        setStroke(comp, 2, 'focus-ring-color');
        bindSpacing(comp, 'strokeWeight', 'border-width-thick');
      }

      menuItemComps.push(comp);
    }

    // Combine MenuItem variants
    const menuItemSet = combineVariants(menuItemComps, 'MenuItem');
    applyGrid(menuItemSet, MENU_ITEM_STATES.length, 32);
    menuItemSet.layoutSizingHorizontal = 'HUG';
    menuItemSet.layoutSizingVertical = 'HUG';
    bindSpacing(menuItemSet, 'paddingTop', 'space-4');
    bindSpacing(menuItemSet, 'paddingRight', 'space-4');
    bindSpacing(menuItemSet, 'paddingBottom', 'space-4');
    bindSpacing(menuItemSet, 'paddingLeft', 'space-4');
    bindSpacing(menuItemSet, 'itemSpacing', 'space-4');
    bindSpacing(menuItemSet, 'counterAxisSpacing', 'space-4');

    // Add Show Icon BOOLEAN property + bind to IconBefore visibility
    const iconPropId = menuItemSet.addComponentProperty('Show Icon', 'BOOLEAN', true);
    for (const variant of menuItemSet.children) {
      if (variant.type !== 'COMPONENT') continue;
      const iconFrame = variant.findOne(function(n) { return n.name === 'IconBefore'; });
      if (iconFrame) {
        setReference(iconFrame, 'visible', iconPropId);
      }
    }

    // Add Label TEXT property + bind
    const labelPropId = menuItemSet.addComponentProperty('Label', 'TEXT', 'Menu item');
    for (const variant of menuItemSet.children) {
      if (variant.type !== 'COMPONENT') continue;
      const labelNode = variant.findOne(function(n) { return n.name === 'Label' && n.type === 'TEXT'; });
      if (labelNode) setReference(labelNode, 'characters', labelPropId);
    }

    // Add Description TEXT property + bind
    const descPropId = menuItemSet.addComponentProperty('Description', 'TEXT', 'Description text');
    for (const variant of menuItemSet.children) {
      if (variant.type !== 'COMPONENT') continue;
      const descNode = variant.findOne(function(n) { return n.name === 'Description' && n.type === 'TEXT'; });
      if (descNode) setReference(descNode, 'characters', descPropId);
    }

    // Hide MenuItem set (instances still work)
    menuItemSet.visible = false;

    // ── Phase 2: Build Menu component set ─────────────────────

    // Resolve MenuItem default variant for instancing
    let menuItemDefault = null;
    for (const child of menuItemSet.children) {
      if (child.type !== 'COMPONENT' && child.type !== 'COMPONENT_SET') continue;
      const n = child.name || '';
      if (n.includes('State=default')) {
        menuItemDefault = child;
        break;
      }
    }
    if (!menuItemDefault) throw new Error('MenuItem default variant not found');

    // Helper: create section heading text
    function createHeading(parent, text) {
      const t = figma.createText();
      t.name = 'SectionHeading';
      parent.appendChild(t);
      t.textStyleId = b4Info.id;
      t.characters = text;
      t.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      t.layoutSizingHorizontal = 'FILL';
      t.layoutSizingVertical = 'HUG';
      bindFill(t, 'color-dark');
      _n++;
      return t;
    }

    // Helper: create action text item
    function createAction(parent, text) {
      const t = figma.createText();
      t.name = 'Action';
      parent.appendChild(t);
      t.textStyleId = b3Info.id;
      t.characters = text;
      t.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      t.layoutSizingHorizontal = 'FILL';
      t.layoutSizingVertical = 'HUG';
      bindFill(t, 'color-dark');
      _n++;
      return t;
    }

    // Helper: override MenuItem instance text
    function overrideMenuItemText(inst, labelText, descText) {
      const contentFrame = inst.findOne(function(n) { return n.name === 'Content'; });
      if (!contentFrame) return;
      const textNodes = contentFrame.findAll(function(n) { return n.type === 'TEXT'; });
      if (textNodes[0]) textNodes[0].characters = labelText;
      if (textNodes[1] && descText) textNodes[1].characters = descText;
    }

    // Helper: populate menu content (shared between inline + dropdown)
    function populateMenuContent(parent) {
      // Section: Starred
      createHeading(parent, 'Starred');
      var inst1 = makeInstance(menuItemDefault, parent);
      overrideMenuItemText(inst1, 'Navigation System', 'Next-gen software project');
      var inst2 = makeInstance(menuItemDefault, parent);
      overrideMenuItemText(inst2, 'Analytics Platform', 'Next-gen service desk');

      // Section: Recent
      createHeading(parent, 'Recent');
      var inst3 = makeInstance(menuItemDefault, parent);
      overrideMenuItemText(inst3, 'Fabric Editor', 'Next-gen software project');
      var inst4 = makeInstance(menuItemDefault, parent);
      overrideMenuItemText(inst4, 'Content Services', 'Classic business project');
      var inst5 = makeInstance(menuItemDefault, parent);
      overrideMenuItemText(inst5, 'Design System', 'Classic software project');

      // Divider
      if (dividerVariant) {
        var divInst = makeInstance(dividerVariant, parent);
        divInst.layoutSizingHorizontal = 'FILL';
      }

      // Action items
      createAction(parent, 'View all projects');
      createAction(parent, 'Create project');
    }

    // ── Inline variant ────────────────────────────────────────
    const inlineComp = makeComponent({
      name: 'Presentation=Inline',
      layoutMode: 'VERTICAL',
      hugH: true,
      hugV: true,
      width: 240,
      height: 200,
      paddingTop: 8,
      paddingRight: 0,
      paddingBottom: 8,
      paddingLeft: 0,
      itemSpacing: 4,
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN',
    });
    inlineComp.x = 0;
    inlineComp.y = 200;
    inlineComp.clipsContent = false;

    // Surface fill + corner
    inlineComp.fills = [{ type: 'SOLID', color: { r: 0.2, g: 0.2, b: 0.2 } }];
    bindFill(inlineComp, 'neutral-500');
    inlineComp.cornerRadius = 8;
    bindCornerRadius(inlineComp, 'corner-md');

    // Bind padding + spacing
    bindSpacing(inlineComp, 'paddingTop', 'space-2');
    bindSpacing(inlineComp, 'paddingBottom', 'space-2');
    bindSpacing(inlineComp, 'paddingLeft', 'space-1');
    bindSpacing(inlineComp, 'paddingRight', 'space-1');
    bindSpacing(inlineComp, 'itemSpacing', 'space-1');

    populateMenuContent(inlineComp);

    // ── Dropdown variant ──────────────────────────────────────
    const dropdownComp = makeComponent({
      name: 'Presentation=Dropdown',
      layoutMode: 'VERTICAL',
      hugH: true,
      hugV: true,
      width: 300,
      height: 200,
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      itemSpacing: 4,
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN',
      noFill: true,
    });
    dropdownComp.x = 320;
    dropdownComp.y = 200;
    dropdownComp.clipsContent = false;
    bindSpacing(dropdownComp, 'itemSpacing', 'space-1');

    // Trigger button — hide leading/trailing icons
    if (triggerButtonVariant) {
      const triggerInst = makeInstance(triggerButtonVariant, dropdownComp);
      triggerInst.name = 'TriggerSlot';
      if (buttonSet) {
        const btnPropDefs = buttonSet.componentPropertyDefinitions || {};
        const hideProps = {};
        for (const [key, def] of Object.entries(btnPropDefs)) {
          if (def.type === 'BOOLEAN' && (key.toLowerCase().includes('leading') || key.toLowerCase().includes('trailing'))) {
            hideProps[key] = false;
          }
        }
        if (Object.keys(hideProps).length > 0) {
          try { triggerInst.setProperties(hideProps); } catch(e) {}
        }
      }
    }

    // Dropdown surface
    const surface = makeFrame({
      parent: dropdownComp,
      name: 'Surface',
      width: 240,
      height: 200,
      layoutMode: 'VERTICAL',
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN',
      paddingTop: 8,
      paddingRight: 0,
      paddingBottom: 8,
      paddingLeft: 0,
      itemSpacing: 4,
    });
    surface.clipsContent = false;
    surface.layoutSizingHorizontal = 'HUG';
    surface.layoutSizingVertical = 'HUG';

    // Surface styling
    surface.fills = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
    bindFill(surface, 'neutral-300');
    surface.cornerRadius = 8;
    bindCornerRadius(surface, 'corner-md');

    bindSpacing(surface, 'paddingTop', 'space-2');
    bindSpacing(surface, 'paddingBottom', 'space-2');
    bindSpacing(surface, 'paddingLeft', 'space-1');
    bindSpacing(surface, 'paddingRight', 'space-1');
    bindSpacing(surface, 'itemSpacing', 'space-1');

    populateMenuContent(surface);

    // ── Combine Menu variants ─────────────────────────────────
    const menuSet = combineVariants([inlineComp, dropdownComp], 'Menu');

    applyGrid(menuSet, 2, 32);
    menuSet.layoutSizingHorizontal = 'HUG';
    menuSet.layoutSizingVertical = 'HUG';
    bindSpacing(menuSet, 'paddingTop', 'space-4');
    bindSpacing(menuSet, 'paddingRight', 'space-4');
    bindSpacing(menuSet, 'paddingBottom', 'space-4');
    bindSpacing(menuSet, 'paddingLeft', 'space-4');
    bindSpacing(menuSet, 'itemSpacing', 'space-4');
    bindSpacing(menuSet, 'counterAxisSpacing', 'space-4');

    return json.safe({ componentSetId: menuSet.id, createdNodes: _n });
  `
}
