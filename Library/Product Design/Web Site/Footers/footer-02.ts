/**
 * @file footer-02.ts
 * @description Schwarzgewalt Footer-02 — Nav links left + copyright right, dark bg
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter02(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-02: Nav links left + copyright right, dark bg
    const footer = figma.createFrame();
    footer.name = "footer-02";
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
    await ApplyFill(footer, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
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
      await ApplyFill(t, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      nav.appendChild(t);
    }
    // Copyright
    const copy = figma.createText();
    copy.name = 'copyright';
    copy.characters = '© 2018 Schwarzgewalt. All Rights Reserved';
    await ApplyTextStyle(copy, "B2 Regular");
    copy.textAlignHorizontal = 'RIGHT';
    await ApplyFill(copy, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    footer.appendChild(copy);
    return { id: footer.id, name: footer.name };
  `;
}
