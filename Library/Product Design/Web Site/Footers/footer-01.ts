/**
 * @file footer-01.ts
 * @description Schwarzgewalt Footer-01 — Simple centered copyright text
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter01(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-01: Simple centered copyright text
    const footer = figma.createFrame();
    footer.name = "footer-01";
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
    footer.paddingLeft = ResolveTokenValue("spacing/space/none", 0);
    await BindToken(footer, "paddingLeft", "spacing/space/none");
    footer.paddingRight = ResolveTokenValue("spacing/space/none", 0);
    await BindToken(footer, "paddingRight", "spacing/space/none");
    footer.fills = [];
    footer.layoutSizingVertical = 'HUG';
    root.appendChild(footer);
    // Text
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    const text = figma.createText();
    text.name = 'p';
    text.characters = '© 2018 Schwarzgewalt. All Rights Reserved';
    await ApplyTextStyle(text, "B2 Regular");
    text.textAlignHorizontal = 'CENTER';
    footer.appendChild(text);
    text.layoutSizingHorizontal = 'FILL';
    return { id: footer.id, name: footer.name };
  `;
}
