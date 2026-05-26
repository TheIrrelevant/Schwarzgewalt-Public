/**
 * @file footer-04.ts
 * @description Schwarzgewalt Footer-04 — Logo left, copyright center, social icons right
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter04(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-04: Logo left, copyright center, social icons right
    const footer = figma.createFrame();
    footer.name = "footer-04";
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
    // Logo placeholder
    const logo = figma.createRectangle();
    logo.name = 'logo';
    logo.resize(100, 40);
    logo.cornerRadius = 4;
    await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
    footer.appendChild(logo);
    // Copyright
    const copy = figma.createText();
    copy.name = 'copyright';
    copy.characters = '© 2013-2018 Schwarzgewalt';
    await ApplyTextStyle(copy, "B2 Regular");
    copy.textAlignHorizontal = 'CENTER';
    footer.appendChild(copy);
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
