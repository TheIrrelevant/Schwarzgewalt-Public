/**
 * @file Navbar shell component-set script generator for Tier 6
 * @module engine/step4/tier6/navbar-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-21T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change variant set -- Type(transparent/solid) x State(default/scrolled) = 4 variants
 *
 * 2 axes: Type(2) x State(2) = 4 variants.
 * Transparent: no fill, no border, no shadow.
 * Solid: neutral-200 fill, border, shadow.
 * Default: standard appearance.
 * Scrolled: solid fill + DROP_SHADOW elevation (scroll triggers background).
 * Layout: Brand (left) | Nav links (center) | CTA (right).
 * BOOLEAN: Show Nav, Show Action.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

const GREY_1X1_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mOcMfN/PQAGIwKBAe0lfwAAAABJRU5ErkJggg=='

function collectTokenNames(): string[] {
  return [
    'navbar/solid/fill',
    'navbar/solid/border',
    'navbar/transparent/fill',
    'navbar/transparent/border',
    'navbar/padding-y',
    'navbar/padding-x',
    'navbar/nav/gap',
    'navbar/brand/width',
    'navbar/brand/height',
    'border-width-medium',
    'elevation/2/blur',
    'elevation/2/offset-x',
    'elevation/2/offset-y',
    'elevation/2/spread',
    'elevation/2/color',
    'device-desktop',
    'color-light',
  ]
}

export function generateNavbarScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const TYPES = ['transparent', 'solid'];
    const STATES = ['default', 'scrolled'];

    function capitalize(s) {
      return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // -- Dependency resolution --
    const linkSet = findComponentSet('Link');
    const buttonSet = findComponentSet('Button');

    function findVariantByProps(set, propChecks) {
      if (!set) return null;
      for (const child of set.children) {
        if (child.type !== 'COMPONENT') continue;
        const n = child.name || '';
        let match = true;
        for (let j = 0; j < propChecks.length; j++) {
          if (!n.includes(propChecks[j])) { match = false; break; }
        }
        if (match) return child;
      }
      return null;
    }

    const linkDefault = findVariantByProps(linkSet, ['Appearance=default', 'State=default']);
    const buttonPrimary = findVariantByProps(buttonSet, ['Appearance=primary', 'Size=md', 'State=default']);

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
    let idx = 0;

    for (let ti = 0; ti < TYPES.length; ti++) {
      const type = TYPES[ti];
      const isTransparent = type === 'transparent';

      for (let si = 0; si < STATES.length; si++) {
        const state = STATES[si];
        const isScrolled = state === 'scrolled';

        const variantName = 'Type=' + capitalize(type) + ', State=' + capitalize(state);

        const hasShadow = isScrolled;
        const hasBorder = !isTransparent;

        // Root: HORIZONTAL, SPACE_BETWEEN
        const comp = makeComponent({
          name: variantName,
          layoutMode: 'HORIZONTAL',
          hugH: true,
          hugV: true,
          width: 1280,
          height: 64,
          paddingTop: 12,
          paddingBottom: 12,
          paddingLeft: 32,
          paddingRight: 32,
          itemSpacing: 32,
          primaryAxisAlignItems: 'SPACE_BETWEEN',
          counterAxisAlignItems: 'CENTER',
        });

        comp.x = (idx % 2) * 1400;
        comp.y = Math.floor(idx / 2) * 120;
        comp.clipsContent = false;
        bindSpacing(comp, 'paddingTop', 'navbar/padding-y');
        bindSpacing(comp, 'paddingBottom', 'navbar/padding-y');
        bindSpacing(comp, 'paddingLeft', 'navbar/padding-x');
        bindSpacing(comp, 'paddingRight', 'navbar/padding-x');

        // Fill -- transparent token or neutral-200
        comp.fills = [{ type: 'SOLID', color: isTransparent ? { r: 0, g: 0, b: 0 } : { r: 0.86, g: 0.86, b: 0.86 } }];
        bindFill(comp, isTransparent ? 'navbar/transparent/fill' : 'navbar/solid/fill');

        // Border bottom only (solid type only)
        if (hasBorder) {
          comp.strokes = [{ type: 'SOLID', color: { r: 0.53, g: 0.53, b: 0.55 } }];
          comp.strokeTopWeight = 0;
          comp.strokeBottomWeight = 1.5;
          comp.strokeLeftWeight = 0;
          comp.strokeRightWeight = 0;
          bindStroke(comp, 'navbar/solid/border');
          try { bindSpacing(comp, 'strokeBottomWeight', 'border-width-medium'); } catch(e) {}
        }

        // Shadow on scrolled -- elevation-2 token binding
        if (hasShadow) {
          comp.effects = [{
            type: 'DROP_SHADOW',
            visible: true,
            blendMode: 'NORMAL',
            radius: 8,
            offset: { x: 0, y: 4 },
            spread: 0,
            color: { r: 0, g: 0, b: 0, a: 0.2 },
          }];
          try { bindEffectProp(comp, 0, 'radius', 'elevation/2/blur'); } catch(e) {}
          try { bindEffectProp(comp, 0, 'offsetX', 'elevation/2/offset-x'); } catch(e) {}
          try { bindEffectProp(comp, 0, 'offsetY', 'elevation/2/offset-y'); } catch(e) {}
          try { bindEffectProp(comp, 0, 'spread', 'elevation/2/spread'); } catch(e) {}
          try { bindEffectProp(comp, 0, 'color', 'elevation/2/color'); } catch(e) {}
        }

        // -- Brand: container holding either Logo (image) or BrandLabel (text) --
        const brand = makeFrame({
          parent: comp,
          name: 'Brand',
          width: 120,
          height: 40,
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
        brand.clipsContent = true;
        bindSpacing(brand, 'width', 'navbar/brand/width');
        bindSpacing(brand, 'height', 'navbar/brand/height');
        brand.layoutSizingHorizontal = 'FIXED';
        brand.layoutSizingVertical = 'FIXED';

        // -- Logo: image-fill child (default-on)
        const logo = makeFrame({
          parent: brand,
          name: 'Logo',
          width: 120,
          height: 40,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 0,
        });
        const bytes = figma.base64Decode('${GREY_1X1_PNG}');
        const image = figma.createImage(bytes);
        logo.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: image.hash }];
        logo.layoutSizingHorizontal = 'FILL';
        logo.layoutSizingVertical = 'FILL';

        // -- BrandLabel: text alternative to logo (default-off)
        const brandLabel = await makeText({
          parent: brand,
          name: 'BrandLabel',
          text: 'Brand',
          style: 'H6 Headline',
        });
        brandLabel.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
        bindFill(brandLabel, 'color-light');
        brandLabel.visible = false;

        // -- Nav links --
        const nav = makeFrame({
          parent: comp,
          name: 'PrimaryNav',
          width: 300,
          height: 40,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 24,
          noFill: true,
        });
        nav.layoutSizingHorizontal = 'HUG';
        nav.layoutSizingVertical = 'HUG';
        nav.clipsContent = false;
        bindSpacing(nav, 'itemSpacing', 'navbar/nav/gap');

        const navLabels = ['Work', 'Services', 'About'];
        for (let i = 0; i < navLabels.length; i++) {
          if (linkDefault) {
            const linkInst = makeInstance(linkDefault, nav);
            linkInst.name = 'NavLink' + (i + 1);
          }
        }

        // -- Actions --
        const actions = makeFrame({
          parent: comp,
          name: 'Actions',
          width: 120,
          height: 40,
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
        actions.layoutSizingHorizontal = 'HUG';
        actions.layoutSizingVertical = 'HUG';
        actions.clipsContent = false;

        if (buttonPrimary) {
          const ctaInst = makeInstance(buttonPrimary, actions);
          ctaInst.name = 'PrimaryAction';
          hideButtonIcons(ctaInst);
        }

        // -- Component properties --
        const showNavPropId = addProperty(comp, 'Show Nav', 'BOOLEAN', true);
        const showActionPropId = addProperty(comp, 'Show Action', 'BOOLEAN', true);
        const showBrandImagePropId = addProperty(comp, 'Show Brand Image', 'BOOLEAN', true);
        const showBrandTextPropId = addProperty(comp, 'Show Brand Text', 'BOOLEAN', false);
        const brandLabelPropId = addProperty(comp, 'Brand Label', 'TEXT', 'Brand');

        setReference(logo, 'visible', showBrandImagePropId);
        setReference(brandLabel, 'visible', showBrandTextPropId);
        setReference(brandLabel, 'characters', brandLabelPropId);

        for (const child of comp.children) {
          if (child.name === 'PrimaryNav') {
            setReference(child, 'visible', showNavPropId);
          }
          if (child.name === 'Actions') {
            setReference(child, 'visible', showActionPropId);
          }
        }

        components.push(comp);
        idx++;
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'Navbar');

    // 1. Reset layout — remove any inherited bindings from combineAsVariants
    set.layoutMode = 'NONE';

    // 2. Re-apply vertical auto-layout from scratch
    set.layoutMode = 'VERTICAL';
    set.primaryAxisSizingMode = 'AUTO';
    set.counterAxisSizingMode = 'FIXED';
    set.layoutSizingVertical = 'HUG';
    set.itemSpacing = 0;
    set.counterAxisSpacing = 0;
    set.paddingTop = 32;
    set.paddingRight = 0;
    set.paddingBottom = 0;
    set.paddingLeft = 0;

    // 3. Width bound to grid/device/desktop token
    set.resize(1440, set.height);
    bindSpacing(set, 'width', 'device-desktop');

    // 4. Navbar variants fill parent width
    for (const child of set.children) {
      child.layoutSizingHorizontal = 'FILL';
    }

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
