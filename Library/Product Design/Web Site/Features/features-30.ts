/**
 * @file features-30.ts
 * @description Schwarzgewalt Features-30 — 4 columns (icon + title + Learn button), centered
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures30(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-30: 4 columns (icon + title + Learn button), centered
    const section = figma.createFrame();
    section.name = 'features-30';
    section.layoutMode = 'HORIZONTAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'MIN';
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "itemSpacing", "spacing/space/6");
    section.fills = [];
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    const features = [
      'The all-powerful Pointing has no control',
      'Far far away, behind the word mountains',
      'The Big Oxmox advised her not to do so',
      'The copy warned the Little Blind Text',
    ];
    for (const title of features) {
      const col = figma.createFrame();
      col.name = title;
      col.layoutMode = 'VERTICAL';
      col.primaryAxisSizingMode = 'AUTO';
      col.counterAxisSizingMode = 'AUTO';
      col.primaryAxisAlignItems = 'CENTER';
      col.counterAxisAlignItems = 'CENTER';
      col.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(col, "itemSpacing", "spacing/space/2");
      col.fills = [];
      section.appendChild(col);
      col.layoutSizingHorizontal = 'FILL';
      col.layoutSizingVertical = 'HUG';
      const icon = await CreateIconInstance("sparkles");
      icon.name = "Icon/sparkles";
      icon.resize(48, 48);
      col.appendChild(icon);
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H5 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      t.textAlignHorizontal = 'CENTER';
      col.appendChild(t);
      t.layoutSizingHorizontal = 'FILL';
      // Learn button
      const btn = figma.createFrame();
      btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
      col.appendChild(btn);
      btn.layoutSizingVertical = 'HUG';
      const btnText = figma.createText();
      btnText.name = 'label';
      btnText.characters = 'Learn';
      btn.appendChild(btnText);
    }
    return { id: section.id, name: section.name };
  `;
}
