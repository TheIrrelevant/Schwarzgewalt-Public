/**
 * @file footer-11.ts
 * @description Schwarzgewalt Footer-11 — Copyright left, logo center, nav links right
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter11(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-11: Copyright left, logo center, nav links right
    const footer = figma.createFrame();
    footer.name = "footer-11";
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
    // Copyright
    const copy = figma.createText();
    copy.name = 'copyright';
    copy.characters = '© 2018 Schwarzgewalt';
    await ApplyTextStyle(copy, "B2 Regular");
    footer.appendChild(copy);
    // Logo placeholder
    const logo = figma.createRectangle();
    logo.name = 'logo';
    logo.resize(100, 40);
    logo.cornerRadius = 4;
    await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
    footer.appendChild(logo);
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
    const links = ['Privacy', 'Terms', 'About'];
    for (const label of links) {
      const t = figma.createText();
      t.name = label;
      t.characters = label;
      await ApplyTextStyle(t, "B2 Regular");
      nav.appendChild(t);
    }
    return { id: footer.id, name: footer.name };
  `;
}
