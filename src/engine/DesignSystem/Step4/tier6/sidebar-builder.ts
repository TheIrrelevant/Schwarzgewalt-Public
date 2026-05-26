/**
 * @file Sidebar component-set script generator for Tier 6
 * @module engine/step4/tier6/sidebar-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-05-08T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Rewrite -- replaces 5-phase NavItem/Header/Body/Footer/Shell builder with a flat 6-variant Sidebar set modelled on Library/Sidebar/sidebar-01..06 layouts (Plain / Badge / Icon / IconBadge / Divided / Accordion). Anatomy parameter currently ignored -- anatomy entry will be re-shaped after visual review.
 *
 * Produces a single Sidebar ComponentSet on the supplied page:
 *   Variant=Plain       -- text-only menu
 *   Variant=Badge       -- text + count badges
 *   Variant=Icon        -- leading icon + text
 *   Variant=IconBadge   -- leading icon + text + count badge
 *   Variant=Divided     -- icon + text with horizontal divider mid-list
 *   Variant=Accordion   -- icon + text, first item expanded into 3 sub-rows
 *
 * Each variant: 240xfit vertical container, 6 menu items, first item active.
 * Items are inline frames -- no NavItem child set.
 * All tokens use slash-format Figma variable names.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

const GREY_1X1_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mOcMfN/PQAGIwKBAe0lfwAAAABJRU5ErkJggg=='

function collectTokenNames(): string[] {
  return []
}

export function generateSidebarScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    var VARIANTS = ['Plain', 'Badge', 'Icon', 'IconBadge', 'Divided', 'Accordion'];
    var ITEM_LABELS = ['Dashboard', 'Members', 'Wallet', 'Filters', 'Activity', 'Settings'];
    var ICON_NAMES = ['layout-dashboard', 'users', 'wallet', 'sliders-horizontal', 'bell', 'settings'];
    var BADGE_LABELS = ['', '12', 'New', '', '3', ''];
    var SUB_ITEMS = ['Overview', 'Activity', 'Permissions'];

    function findFirstIcon(names) {
      for (var i = 0; i < names.length; i++) {
        var c = findComponent(names[i]);
        if (c) return c;
      }
      return null;
    }

    var iconCache = {};
    for (var i = 0; i < ICON_NAMES.length; i++) {
      iconCache[ICON_NAMES[i]] = findFirstIcon([ICON_NAMES[i], 'home', 'circle']);
    }

    var avatarSet = findComponentSet('Avatar');
    var avatarVariant = null;
    if (avatarSet) {
      for (var ai = 0; ai < avatarSet.children.length; ai++) {
        var av = avatarSet.children[ai];
        if (av.type !== 'COMPONENT') continue;
        var an = av.name || '';
        if (an.indexOf('Shape=circle') >= 0 && an.indexOf('Size=md') >= 0) {
          avatarVariant = av;
          break;
        }
      }
      if (!avatarVariant) {
        for (var aj = 0; aj < avatarSet.children.length; aj++) {
          if (avatarSet.children[aj].type === 'COMPONENT') { avatarVariant = avatarSet.children[aj]; break; }
        }
      }
    }

    var b2Info = getStyleInfo('B2 Regular');
    var captionInfo = getStyleInfo('Caption Regular');
    if (b2Info && b2Info.fontName) await figma.loadFontAsync(b2Info.fontName);
    if (captionInfo && captionInfo.fontName) await figma.loadFontAsync(captionInfo.fontName);

    function placeIcon(parent, iconComp) {
      if (!iconComp) return null;
      var inst = makeInstance(iconComp, parent);
      inst.resize(20, 20);
      try { clearFill(inst); } catch (e) {}
      inst.layoutSizingHorizontal = 'FIXED';
      inst.layoutSizingVertical = 'FIXED';
      var vec = findVectorChild(inst);
      if (vec) {
        try { setStroke(vec, 1.5, 'color/neutral/900'); } catch (e) {}
      }
      return inst;
    }

    async function makeBadge(parent, label) {
      var b = makeFrame({
        parent: parent, name: 'Badge',
        layoutMode: 'HORIZONTAL',
        primaryAxisAlignItems: 'CENTER', counterAxisAlignItems: 'CENTER',
        paddingTop: 2, paddingBottom: 2, paddingLeft: 8, paddingRight: 8,
        itemSpacing: 0,
        width: 24, height: 18,
      });
      b.layoutSizingHorizontal = 'HUG';
      b.layoutSizingVertical = 'HUG';
      b.cornerRadius = 9999;
      try { bindCornerRadius(b, 'shape/corner/full'); } catch (e) {}
      b.fills = [{ type: 'SOLID', color: { r: 0.11, g: 0.11, b: 0.11 } }];
      try { bindFill(b, 'color/primary/600'); } catch (e) {}
      var t = await makeText({
        parent: b, name: 'BadgeLabel', style: 'Caption Regular', text: label,
      });
      t.fills = [{ type: 'SOLID', color: { r: 0.98, g: 1, b: 1 } }];
      try { bindFill(t, 'color/utility/foreground'); } catch (e) {}
      return b;
    }

    async function makeMenuItem(parent, opts) {
      var collapsed = opts.collapsed === true;
      var item = makeFrame({
        parent: parent, name: 'MenuItem',
        layoutMode: 'HORIZONTAL',
        primaryAxisAlignItems: collapsed ? 'CENTER' : 'MIN',
        counterAxisAlignItems: 'CENTER',
        paddingTop: 8, paddingBottom: 8,
        paddingLeft: collapsed ? 8 : 12,
        paddingRight: collapsed ? 8 : 12,
        itemSpacing: 12,
        width: collapsed ? 40 : 208, height: collapsed ? 40 : 36,
      });
      item.layoutSizingHorizontal = collapsed ? 'HUG' : 'FILL';
      item.layoutSizingVertical = 'HUG';
      item.cornerRadius = 4;
      try { bindCornerRadius(item, 'shape/corner/sm'); } catch (e) {}
      try {
        bindSpacing(item, 'paddingTop', 'spacing/space/1');
        bindSpacing(item, 'paddingBottom', 'spacing/space/1');
        bindSpacing(item, 'paddingLeft', 'spacing/space/' + (collapsed ? '1' : '2'));
        bindSpacing(item, 'paddingRight', 'spacing/space/' + (collapsed ? '1' : '2'));
        bindSpacing(item, 'itemSpacing', 'spacing/space/2');
      } catch (e) {}
      if (opts.active) {
        item.fills = [{ type: 'SOLID', color: { r: 0.95, g: 0.95, b: 0.95 } }];
        try { bindFill(item, 'color/neutral/100'); } catch (e) {}
      } else {
        item.fills = [];
      }

      if (opts.icon && opts.iconComp) placeIcon(item, opts.iconComp);

      if (!collapsed) {
        var label = await makeText({
          parent: item, name: 'Label', style: 'B2 Regular', text: opts.label,
        });
        try { label.layoutSizingHorizontal = 'HUG'; } catch (e) {}
        label.fills = [{ type: 'SOLID', color: { r: 0.18, g: 0.18, b: 0.18 } }];
        try { bindFill(label, 'color/neutral/900'); } catch (e) {}

        if (opts.badge) await makeBadge(item, opts.badge);
      } else if (opts.badge) {
        // Mini notification dot beside the icon in collapsed mode.
        var dot = figma.createEllipse();
        dot.name = 'NotificationDot';
        item.appendChild(dot);
        dot.resize(8, 8);
        dot.fills = [{ type: 'SOLID', color: { r: 0.11, g: 0.11, b: 0.11 } }];
        try { bindFill(dot, 'color/primary/600'); } catch (e) {}
        dot.layoutSizingHorizontal = 'FIXED';
        dot.layoutSizingVertical = 'FIXED';
        _n++;
      }
      return item;
    }

    function makeDivider(parent) {
      var d = makeRect({ parent: parent, name: 'Divider', width: 200, height: 1 });
      d.fills = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
      try { bindFill(d, 'color/neutral/200'); } catch (e) {}
      d.layoutSizingHorizontal = 'FILL';
      d.layoutSizingVertical = 'FIXED';
      return d;
    }

    async function makeSubMenu(parent, collapsed) {
      var sub = makeFrame({
        parent: parent, name: 'SubMenu',
        layoutMode: 'VERTICAL',
        primaryAxisAlignItems: collapsed ? 'CENTER' : 'MIN',
        counterAxisAlignItems: collapsed ? 'CENTER' : 'MIN',
        paddingTop: 4, paddingBottom: 4,
        paddingLeft: collapsed ? 0 : 32, paddingRight: 0,
        itemSpacing: 4,
        width: 200, height: 80,
      });
      sub.layoutSizingHorizontal = 'FILL';
      sub.layoutSizingVertical = 'HUG';
      sub.fills = [];
      for (var i = 0; i < SUB_ITEMS.length; i++) {
        // In collapsed mode shrink labels to their first letter so they fit
        // a 40px-wide rail next to the icons.
        var subText = collapsed ? SUB_ITEMS[i].charAt(0) : SUB_ITEMS[i];
        var t = await makeText({
          parent: sub, name: 'SubItem', style: 'B2 Regular', text: subText,
        });
        try { t.layoutSizingHorizontal = 'HUG'; } catch (e) {}
        t.fills = [{ type: 'SOLID', color: { r: 0.41, g: 0.41, b: 0.41 } }];
        try { bindFill(t, 'color/neutral/700'); } catch (e) {}
      }
      return sub;
    }

    async function buildVariant(name, isCollapsed) {
      var collapsed = isCollapsed === true;
      // In collapsed mode every variant is icon-only, so showIcon is forced true.
      var showIcon = collapsed || name === 'Icon' || name === 'IconBadge' || name === 'Divided' || name === 'Accordion';
      // Badges are kept in collapsed mode too -- Badge/IconBadge variants render
      // a mini count chip next to the icon to surface notification counts.
      var showBadge = name === 'Badge' || name === 'IconBadge';
      var divided = name === 'Divided';
      // Accordion stays on in collapsed mode but sub-items are abbreviated to a single letter.
      var accordion = name === 'Accordion';

      var comp = makeComponent({
        name: 'Variant=' + name + ', Layout=' + (collapsed ? 'Collapsed' : 'Expanded'),
        layoutMode: 'VERTICAL',
        primaryAxisAlignItems: collapsed ? 'CENTER' : 'MIN',
        counterAxisAlignItems: collapsed ? 'CENTER' : 'MIN',
        paddingTop: 16, paddingBottom: 16,
        paddingLeft: collapsed ? 8 : 16, paddingRight: collapsed ? 8 : 16,
        itemSpacing: 4,
        width: collapsed ? 80 : 240, height: 480,
        noFill: true,
      });
      comp.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      try { bindFill(comp, 'color/utility/background'); } catch (e) {}
      try {
        bindSpacing(comp, 'paddingTop', 'spacing/space/2');
        bindSpacing(comp, 'paddingBottom', 'spacing/space/2');
        bindSpacing(comp, 'paddingLeft', 'spacing/space/2');
        bindSpacing(comp, 'paddingRight', 'spacing/space/2');
        bindSpacing(comp, 'itemSpacing', 'spacing/space/1');
      } catch (e) {}

      // Header -- collapsed: logo only, square 36x36, centered.
      //          expanded: logo (108 x 36, 3:1) on the left + chevron icon on the right
      var header = makeFrame({
        parent: comp, name: 'Header',
        layoutMode: 'HORIZONTAL',
        primaryAxisAlignItems: collapsed ? 'CENTER' : 'SPACE_BETWEEN',
        counterAxisAlignItems: 'CENTER',
        paddingTop: 8, paddingBottom: 8, paddingLeft: 8, paddingRight: 8,
        itemSpacing: 12,
        width: 200, height: 52,
      });
      header.fills = [];
      header.layoutSizingHorizontal = 'FILL';
      header.layoutSizingVertical = 'HUG';
      try {
        bindSpacing(header, 'paddingTop', 'spacing/space/1');
        bindSpacing(header, 'paddingBottom', 'spacing/space/1');
        bindSpacing(header, 'paddingLeft', 'spacing/space/1');
        bindSpacing(header, 'paddingRight', 'spacing/space/1');
        bindSpacing(header, 'itemSpacing', 'spacing/space/2');
      } catch (e) {}

      var logoW = collapsed ? 36 : 108;
      var logoH = 36;
      var logo = makeRect({ parent: header, name: 'Logo', width: logoW, height: logoH });
      var logoBytes = figma.base64Decode('${GREY_1X1_PNG}');
      var logoImage = figma.createImage(logoBytes);
      logo.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: logoImage.hash }];
      logo.cornerRadius = 4;
      try { bindCornerRadius(logo, 'shape/corner/sm'); } catch (e) {}
      logo.layoutSizingHorizontal = 'FIXED';
      logo.layoutSizingVertical = 'FIXED';

      // Both modes render an expand/collapse chevron in the header so the user
      // can toggle the sidebar layout. Direction differs by mode for readability.
      var chevronName = collapsed ? 'chevron-right' : 'chevron-left';
      var collapseIconComp = findFirstIcon([chevronName, 'chevron-down', 'sidebar', 'menu']);
      if (collapseIconComp) {
        placeIcon(header, collapseIconComp);
      }

      // Divider below the header to mirror the footer divider
      makeDivider(comp);

      for (var idx = 0; idx < ITEM_LABELS.length; idx++) {
        if (divided && idx === Math.floor(ITEM_LABELS.length / 2)) {
          makeDivider(comp);
        }
        var iconComp = showIcon ? iconCache[ICON_NAMES[idx % ICON_NAMES.length]] : null;
        var badgeText = showBadge ? BADGE_LABELS[idx] : '';
        await makeMenuItem(comp, {
          label: ITEM_LABELS[idx],
          icon: showIcon,
          iconComp: iconComp,
          badge: badgeText,
          active: idx === 0,
          collapsed: collapsed,
        });
        if (accordion && idx === 0) {
          await makeSubMenu(comp, collapsed);
        }
      }

      // Spacer pushes the footer to the bottom when the variant is height-FILL
      var spacer = makeFrame({
        parent: comp, name: 'Spacer',
        layoutMode: 'VERTICAL',
        primaryAxisAlignItems: 'MIN', counterAxisAlignItems: 'MIN',
        paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0,
        itemSpacing: 0,
        width: 200, height: 1,
      });
      spacer.fills = [];
      spacer.layoutSizingHorizontal = 'FILL';
      spacer.layoutSizingVertical = 'FILL';

      makeDivider(comp);

      var footer = makeFrame({
        parent: comp, name: 'Footer',
        layoutMode: 'HORIZONTAL',
        primaryAxisAlignItems: collapsed ? 'CENTER' : 'MIN',
        counterAxisAlignItems: 'CENTER',
        paddingTop: 8, paddingBottom: 8, paddingLeft: 8, paddingRight: 8,
        itemSpacing: 12,
        width: 200, height: 48,
      });
      footer.fills = [];
      footer.layoutSizingHorizontal = 'FILL';
      footer.layoutSizingVertical = 'HUG';
      try {
        bindSpacing(footer, 'paddingTop', 'spacing/space/1');
        bindSpacing(footer, 'paddingBottom', 'spacing/space/1');
        bindSpacing(footer, 'paddingLeft', 'spacing/space/1');
        bindSpacing(footer, 'paddingRight', 'spacing/space/1');
        bindSpacing(footer, 'itemSpacing', 'spacing/space/2');
      } catch (e) {}

      if (avatarVariant) {
        var avInst = makeInstance(avatarVariant, footer);
        avInst.layoutSizingHorizontal = 'FIXED';
        avInst.layoutSizingVertical = 'FIXED';
      }

      if (!collapsed) {
        var info = makeFrame({
          parent: footer, name: 'UserInfo',
          layoutMode: 'VERTICAL',
          primaryAxisAlignItems: 'MIN', counterAxisAlignItems: 'MIN',
          paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0,
          itemSpacing: 0,
          width: 100, height: 32,
        });
        info.fills = [];
        info.layoutSizingHorizontal = 'HUG';
        info.layoutSizingVertical = 'HUG';

        var userName = await makeText({
          parent: info, name: 'UserName', style: 'B2 Regular', text: 'Mira Ozeren',
        });
        try { userName.layoutSizingHorizontal = 'HUG'; } catch (e) {}
        userName.fills = [{ type: 'SOLID', color: { r: 0.18, g: 0.18, b: 0.18 } }];
        try { bindFill(userName, 'color/neutral/900'); } catch (e) {}

        var userRole = await makeText({
          parent: info, name: 'UserRole', style: 'Caption Regular', text: 'Studio Lead',
        });
        try { userRole.layoutSizingHorizontal = 'HUG'; } catch (e) {}
        userRole.fills = [{ type: 'SOLID', color: { r: 0.41, g: 0.41, b: 0.41 } }];
        try { bindFill(userRole, 'color/neutral/700'); } catch (e) {}
      }

      return comp;
    }

    var allComponents = [];
    for (var v = 0; v < VARIANTS.length; v++) {
      var expandedC = await buildVariant(VARIANTS[v], false);
      allComponents.push(expandedC);
    }
    for (var v2 = 0; v2 < VARIANTS.length; v2++) {
      var collapsedC = await buildVariant(VARIANTS[v2], true);
      allComponents.push(collapsedC);
    }

    var sidebarSet = combineVariants(allComponents, 'Sidebar');
    sidebarSet.layoutMode = 'HORIZONTAL';
    sidebarSet.itemSpacing = 32;
    sidebarSet.paddingTop = 32;
    sidebarSet.paddingRight = 32;
    sidebarSet.paddingBottom = 32;
    sidebarSet.paddingLeft = 32;
    sidebarSet.primaryAxisAlignItems = 'MIN';
    sidebarSet.counterAxisAlignItems = 'MIN';
    sidebarSet.primaryAxisSizingMode = 'FIXED';
    sidebarSet.counterAxisSizingMode = 'FIXED';
    sidebarSet.resize(1440, 1024);
    try { bindSpacing(sidebarSet, 'width', 'grid/device/desktop'); } catch (e) {}
    sidebarSet.x = 0;
    sidebarSet.y = 0;

    for (var ci = 0; ci < sidebarSet.children.length; ci++) {
      var variantNode = sidebarSet.children[ci];
      try { variantNode.layoutSizingVertical = 'FILL'; } catch (e) {}
    }

    return json.safe({ componentSetId: sidebarSet.id, createdNodes: _n });
  `
}
