/**
 * @file Appbar composite component-set script generator for Tier 6
 * @module engine/step4/tier6/appbar-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 *
 * Produces 2 component sets on the same page:
 *   Appbar/Tablet — Type(Transparent/Solid), width bound to device-tablet
 *   Appbar/Mobile — Type(Transparent/Solid), width bound to device-mobile
 *
 * Root: HORIZONTAL, SPACE_BETWEEN.
 * Left: Logo IMAGE frame. Middle: TextInput instance. Right: Avatar + 3x IconButton.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

const GREY_1X1_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mOcMfN/PQAGIwKBAe0lfwAAAABJRU5ErkJggg=='

function collectTokenNames(): string[] {
  return [
    'appbar/solid/fill',
    'appbar/transparent/fill',
    'appbar/padding-y',
    'appbar/padding-x',
    'appbar/left/padding',
    'appbar/left/gap',
    'appbar/right/padding',
    'appbar/right/gap',
    'appbar/logo/width',
    'appbar/logo/height',
    'appbar/logo/mobile-width',
    'device-tablet',
    'device-mobile',
  ]
}

export function generateAppbarScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    var TYPES = ['transparent', 'solid'];

    function capitalize(s) {
      return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // ── Dependency resolution ──
    var textInputSet = findComponentSet('TextInput');
    var avatarSet = findComponentSet('Avatar');
    var iconButtonSet = findComponentSet('IconButton');

    function findVariantByProps(set, propChecks) {
      if (!set) return null;
      for (var child of set.children) {
        if (child.type !== 'COMPONENT') continue;
        var n = child.name || '';
        var match = true;
        for (var j = 0; j < propChecks.length; j++) {
          if (!n.includes(propChecks[j])) { match = false; break; }
        }
        if (match) return child;
      }
      return null;
    }

    var textInputVariant = findVariantByProps(textInputSet, ['Size=md', 'Appearance=none', 'State=default']);
    var avatarVariant = findVariantByProps(avatarSet, ['Shape=circle', 'Size=md']);
    var iconBtnVariant = findVariantByProps(iconButtonSet, ['Size=sm', 'Appearance=subtle', 'Shape=square', 'State=default']);

    var logOutIcon = findComponent('log-out');
    var handHelpingIcon = findComponent('hand-helping');
    var menuIcon = findComponent('menu');

    function buildVariants(deviceWidth, isMobile) {
      var components = [];

      for (var ti = 0; ti < TYPES.length; ti++) {
        var type = TYPES[ti];
        var isTransparent = type === 'transparent';
        var variantName = 'Type=' + capitalize(type);

        var comp = makeComponent({
          name: variantName,
          layoutMode: 'HORIZONTAL',
          hugV: true,
          width: deviceWidth,
          height: 56,
          paddingTop: 8,
          paddingBottom: 8,
          paddingLeft: 8,
          paddingRight: 8,
          primaryAxisAlignItems: 'SPACE_BETWEEN',
          counterAxisAlignItems: 'CENTER',
          noFill: true,
        });
        comp.clipsContent = false;

        comp.fills = [{ type: 'SOLID', color: isTransparent ? { r: 0, g: 0, b: 0 } : { r: 0.86, g: 0.86, b: 0.86 } }];
        bindFill(comp, isTransparent ? 'appbar/transparent/fill' : 'appbar/solid/fill');

        bindSpacing(comp, 'paddingTop', 'appbar/padding-y');
        bindSpacing(comp, 'paddingBottom', 'appbar/padding-y');
        bindSpacing(comp, 'paddingLeft', 'appbar/padding-x');
        bindSpacing(comp, 'paddingRight', 'appbar/padding-x');

        comp.effects = [];

        // ── Left — Logo ──
        var left = makeFrame({
          parent: comp, name: 'Left',
          width: 220, height: 48, noFill: true,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0,
          itemSpacing: 0,
        });
        left.clipsContent = false;
        left.layoutSizingHorizontal = 'HUG';
        left.layoutSizingVertical = 'HUG';
        bindSpacing(left, 'paddingTop', 'appbar/left/padding');
        bindSpacing(left, 'paddingBottom', 'appbar/left/padding');
        bindSpacing(left, 'paddingLeft', 'appbar/left/padding');
        bindSpacing(left, 'paddingRight', 'appbar/left/padding');
        bindSpacing(left, 'itemSpacing', 'appbar/left/gap');

        var logo = makeFrame({
          parent: left, name: 'Logo',
          width: 200, height: 40,
        });
        logo.clipsContent = true;
        logo.layoutSizingHorizontal = 'FIXED';
        logo.layoutSizingVertical = 'FIXED';
        bindSpacing(logo, 'width', isMobile ? 'appbar/logo/mobile-width' : 'appbar/logo/width');
        bindSpacing(logo, 'height', 'appbar/logo/height');

        var bytes = figma.base64Decode('${GREY_1X1_PNG}');
        var image = figma.createImage(bytes);
        logo.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: image.hash }];

        // ── Middle — TextInput ──
        var middle = makeFrame({
          parent: comp, name: 'Middle',
          width: 300, height: 40, noFill: true,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0,
          itemSpacing: 0,
        });
        middle.clipsContent = false;
        middle.layoutSizingHorizontal = 'HUG';
        middle.layoutSizingVertical = 'HUG';

        if (textInputVariant) {
          var tiInst = makeInstance(textInputVariant, middle);
          if (textInputSet) {
            var tiPropDefs = textInputSet.componentPropertyDefinitions || {};
            var tiPropKeys = Object.keys(tiPropDefs);
            var showLeadingKey = tiPropKeys.find(function(k) { return k.startsWith('Show Leading'); });
            var showTrailingKey = tiPropKeys.find(function(k) { return k.startsWith('Show Trailing'); });
            var propsToSet = {};
            if (showLeadingKey) propsToSet[showLeadingKey] = true;
            if (showTrailingKey) propsToSet[showTrailingKey] = true;
            if (Object.keys(propsToSet).length > 0) tiInst.setProperties(propsToSet);
          }
        }

        // ── Right — Avatar + IconButtons ──
        var right = makeFrame({
          parent: comp, name: 'Right',
          width: 200, height: 48, noFill: true,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'MIN',
          counterAxisAlignItems: 'CENTER',
          paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0,
          itemSpacing: 0,
        });
        right.clipsContent = false;
        right.layoutSizingHorizontal = 'HUG';
        right.layoutSizingVertical = 'HUG';
        bindSpacing(right, 'paddingTop', 'appbar/right/padding');
        bindSpacing(right, 'paddingBottom', 'appbar/right/padding');
        bindSpacing(right, 'paddingLeft', 'appbar/right/padding');
        bindSpacing(right, 'paddingRight', 'appbar/right/padding');
        bindSpacing(right, 'itemSpacing', 'appbar/right/gap');

        if (avatarVariant) {
          makeInstance(avatarVariant, right);
        }

        var iconSpecs = [
          { icon: logOutIcon },
          { icon: handHelpingIcon },
          { icon: menuIcon },
        ];

        for (var ii = 0; ii < iconSpecs.length; ii++) {
          if (iconBtnVariant) {
            var ibInst = makeInstance(iconBtnVariant, right);
            var targetIcon = iconSpecs[ii].icon;
            if (targetIcon) {
              var iconChild = ibInst.findOne(function(n) { return n.type === 'INSTANCE'; });
              if (iconChild) {
                iconChild.swapComponent(targetIcon);
              }
            }
          }
        }

        components.push(comp);
      }

      return components;
    }

    function setupSet(set, deviceToken) {
      set.layoutMode = 'NONE';
      set.layoutMode = 'VERTICAL';
      set.primaryAxisSizingMode = 'AUTO';
      set.counterAxisSizingMode = 'FIXED';
      set.layoutSizingVertical = 'HUG';
      set.itemSpacing = 0;
      set.paddingTop = 0;
      set.paddingRight = 0;
      set.paddingBottom = 0;
      set.paddingLeft = 0;

      set.resize(deviceToken === 'device-tablet' ? 768 : 375, set.height);
      bindSpacing(set, 'width', deviceToken);

      for (var child of set.children) {
        child.layoutSizingHorizontal = 'FILL';
      }
    }

    // ── Build Tablet set ──
    var tabletComponents = buildVariants(768, false);
    var tabletSet = combineVariants(tabletComponents, 'Appbar/Tablet');
    setupSet(tabletSet, 'device-tablet');
    tabletSet.y = 0;

    // ── Build Mobile set ──
    var mobileComponents = buildVariants(375, true);
    var mobileSet = combineVariants(mobileComponents, 'Appbar/Mobile');
    setupSet(mobileSet, 'device-mobile');
    mobileSet.y = tabletSet.height + 80;

    return json.safe({ componentSetId: tabletSet.id, createdNodes: _n });
  `
}
