/**
 * @file footer-07.ts
 * @description Schwarzgewalt Footer-07 — Top row (logo + nav + social), bottom row (copyright)
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter07(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-07: Top row (logo + nav + social), bottom row (copyright)
    const footer = figma.createFrame();
    footer.name = "footer-07";
    footer.layoutMode = 'VERTICAL';
    footer.primaryAxisSizingMode = 'AUTO';
    footer.counterAxisSizingMode = 'FIXED';
    footer.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(footer, "width", "grid/device/desktop");
    footer.primaryAxisAlignItems = 'CENTER';
    footer.counterAxisAlignItems = 'CENTER';
    footer.paddingTop = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(footer, "paddingTop", "spacing/space/4");
    footer.paddingBottom = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(footer, "paddingBottom", "spacing/space/4");
    footer.paddingLeft = 150;
    footer.paddingRight = 150;
    footer.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(footer, "itemSpacing", "spacing/space/3");
    footer.fills = [];
    footer.layoutSizingVertical = 'HUG';
    root.appendChild(footer);
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    // Top row
    const topRow = figma.createFrame();
    topRow.name = 'top-row';
    topRow.layoutMode = 'HORIZONTAL';
    topRow.primaryAxisSizingMode = 'AUTO';
    topRow.counterAxisSizingMode = 'AUTO';
    topRow.primaryAxisAlignItems = 'SPACE_BETWEEN';
    topRow.counterAxisAlignItems = 'CENTER';
    topRow.fills = [];
    footer.appendChild(topRow);
    topRow.layoutSizingHorizontal = 'FILL';
    topRow.layoutSizingVertical = 'HUG';
    // Logo
    const logo = figma.createRectangle();
    logo.name = 'logo';
    logo.resize(100, 40);
    logo.cornerRadius = 4;
    await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
    topRow.appendChild(logo);
    // Nav links
    const nav = figma.createFrame();
    nav.name = 'nav';
    nav.layoutMode = 'HORIZONTAL';
    nav.primaryAxisSizingMode = 'AUTO';
    nav.counterAxisSizingMode = 'AUTO';
    nav.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(nav, "itemSpacing", "spacing/space/3");
    nav.fills = [];
    topRow.appendChild(nav);
    nav.layoutSizingVertical = 'HUG';
    const links = ['Home', 'Features', 'Privacy Policy', 'Terms', 'About'];
    for (const label of links) {
      const t = figma.createText();
      t.name = label;
      t.characters = label;
      await ApplyTextStyle(t, "B2 Regular");
      nav.appendChild(t);
    }
    // Social icons
    const social = figma.createFrame();
    social.name = 'social-icons';
    social.layoutMode = 'HORIZONTAL';
    social.primaryAxisSizingMode = 'AUTO';
    social.counterAxisSizingMode = 'AUTO';
    social.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(social, "itemSpacing", "spacing/space/2");
    social.fills = [];
    topRow.appendChild(social);
    social.layoutSizingVertical = 'HUG';
    const icons = ['twitter', 'facebook', 'instagram', 'youtube', 'linkedin'];
    for (const name of icons) {
      const icon = await CreateIconInstance(name);
      icon.name = name;
      icon.resize(20, 20);
      social.appendChild(icon);
    }
    // Copyright row
    const copy = figma.createText();
    copy.name = 'copyright';
    copy.characters = '© 2018 Schwarzgewalt. All Rights Reserved';
    await ApplyTextStyle(copy, "B2 Regular");
    copy.textAlignHorizontal = 'CENTER';
    footer.appendChild(copy);
    copy.layoutSizingHorizontal = 'FILL';
    return { id: footer.id, name: footer.name };
  `;
}
