/**
 * @file footer-03.ts
 * @description Schwarzgewalt Footer-03 — Logo + nav links left, copyright right
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter03(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-03: Logo + nav links left, copyright right
    const footer = figma.createFrame();
    footer.name = "footer-03";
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
    // Nav with logo
    const nav = figma.createFrame();
    nav.name = 'nav';
    nav.layoutMode = 'HORIZONTAL';
    nav.primaryAxisSizingMode = 'AUTO';
    nav.counterAxisSizingMode = 'AUTO';
    nav.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(nav, "itemSpacing", "spacing/space/3");
    nav.counterAxisAlignItems = 'CENTER';
    nav.fills = [];
    footer.appendChild(nav);
    nav.layoutSizingVertical = 'HUG';
    // Logo placeholder
    const logo = figma.createRectangle();
    logo.name = 'logo';
    logo.resize(100, 40);
    logo.cornerRadius = 4;
    await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
    nav.appendChild(logo);
    const links = ['Features', 'Terms', 'About'];
    for (const label of links) {
      const t = figma.createText();
      t.name = label;
      t.characters = label;
      await ApplyTextStyle(t, "B2 Regular");
      nav.appendChild(t);
    }
    // Copyright
    const copy = figma.createText();
    copy.name = 'copyright';
    copy.characters = '© 2013-2018 Schwarzgewalt';
    await ApplyTextStyle(copy, "B2 Regular");
    copy.textAlignHorizontal = 'RIGHT';
    footer.appendChild(copy);
    return { id: footer.id, name: footer.name };
  `;
}
