/**
 * @file footer-05.ts
 * @description Schwarzgewalt Footer-05 — Nav links left, social icons right
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter05(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-05: Nav links left, social icons right
    const footer = figma.createFrame();
    footer.name = "footer-05";
    footer.layoutMode = 'HORIZONTAL';
    footer.primaryAxisSizingMode = 'AUTO';
    footer.counterAxisSizingMode = 'FIXED';
    footer.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(footer, "width", "grid/device/desktop");
    footer.primaryAxisAlignItems = 'SPACE_BETWEEN';
    footer.counterAxisAlignItems = 'CENTER';
    footer.paddingTop = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(footer, "paddingTop", "spacing/space/4");
    footer.paddingBottom = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(footer, "paddingBottom", "spacing/space/4");
    footer.paddingLeft = 150;
    footer.paddingRight = 150;
    footer.fills = [];
    footer.layoutSizingVertical = 'HUG';
    root.appendChild(footer);
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    // Nav links
    const nav = figma.createFrame();
    nav.name = 'nav';
    nav.layoutMode = 'HORIZONTAL';
    nav.primaryAxisSizingMode = 'AUTO';
    nav.counterAxisSizingMode = 'AUTO';
    nav.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(nav, "itemSpacing", "spacing/space/3");
    nav.fills = [];
    footer.appendChild(nav);
    nav.layoutSizingVertical = 'HUG';
    const links = ['Home', 'Features', 'Terms', 'About'];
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
    footer.appendChild(social);
    social.layoutSizingVertical = 'HUG';
    const icons = ['twitter', 'facebook', 'instagram', 'youtube', 'linkedin'];
    for (const name of icons) {
      const icon = await CreateIconInstance(name);
      icon.name = name;
      icon.resize(20, 20);
      social.appendChild(icon);
    }
    return { id: footer.id, name: footer.name };
  `;
}
