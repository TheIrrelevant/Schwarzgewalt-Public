/**
 * @file footer-12.ts
 * @description Schwarzgewalt Footer-12 — Company info centered + social icons below
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter12(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-12: Company info centered + social icons below
    const footer = figma.createFrame();
    footer.name = "footer-12";
    footer.layoutMode = 'VERTICAL';
    footer.primaryAxisSizingMode = 'AUTO';
    footer.counterAxisSizingMode = 'FIXED';
    footer.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(footer, "width", "grid/device/desktop");
    footer.primaryAxisAlignItems = 'CENTER';
    footer.counterAxisAlignItems = 'CENTER';
    footer.paddingTop = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(footer, "paddingTop", "spacing/space/8");
    footer.paddingBottom = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(footer, "paddingBottom", "spacing/space/8");
    footer.paddingLeft = 150;
    footer.paddingRight = 150;
    footer.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(footer, "itemSpacing", "spacing/space/4");
    footer.fills = [];
    footer.layoutSizingVertical = 'HUG';
    root.appendChild(footer);
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Company info
    const info = figma.createFrame();
    info.name = 'company-info';
    info.layoutMode = 'VERTICAL';
    info.primaryAxisSizingMode = 'AUTO';
    info.counterAxisSizingMode = 'AUTO';
    info.primaryAxisAlignItems = 'CENTER';
    info.counterAxisAlignItems = 'CENTER';
    info.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(info, "itemSpacing", "spacing/space/1");
    info.fills = [];
    footer.appendChild(info);
    info.layoutSizingVertical = 'HUG';
    const name = figma.createText();
    name.name = 'company-name';
    name.characters = 'Company Name';
    await ApplyTextStyle(name, "H5 Headline");
    name.fontName = { family: 'Inter', style: 'Bold' };
    name.textAlignHorizontal = 'CENTER';
    info.appendChild(name);
    const addr = figma.createText();
    addr.name = 'address';
    addr.characters = '70 Bowman St.\\nSouth Windsor, CT 06074';
    await ApplyTextStyle(addr, "B2 Regular");
    addr.textAlignHorizontal = 'CENTER';
    info.appendChild(addr);
    const country = figma.createText();
    country.name = 'country';
    country.characters = 'USA';
    await ApplyTextStyle(country, "B2 Regular");
    country.textAlignHorizontal = 'CENTER';
    info.appendChild(country);
    const phone = figma.createText();
    phone.name = 'phone';
    phone.characters = '+13 827 312 5002';
    await ApplyTextStyle(phone, "B2 Regular");
    phone.textAlignHorizontal = 'CENTER';
    info.appendChild(phone);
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
      icon.resize(24, 24);
      social.appendChild(icon);
    }
    return { id: footer.id, name: footer.name };
  `;
}
