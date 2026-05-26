/**
 * @file features-33.ts
 * @description Schwarzgewalt Features-33 — 3 simple columns (h2 + p), left-aligned
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures33(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-33: 3 simple columns (h2 + p), left-aligned
    const section = figma.createFrame();
    section.name = 'features-33';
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
      ['Feature One', 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.'],
      ['Feature Two', 'A small river named Duden flows by their place and supplies it with the necessary regelialia.'],
      ['Feature Three', 'Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life.'],
    ];
    for (const [title, desc] of features) {
      const col = figma.createFrame();
      col.name = title;
      col.layoutMode = 'VERTICAL';
      col.primaryAxisSizingMode = 'AUTO';
      col.counterAxisSizingMode = 'AUTO';
      col.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(col, "itemSpacing", "spacing/space/1");
      col.fills = [];
      section.appendChild(col);
      col.layoutSizingHorizontal = 'FILL';
      col.layoutSizingVertical = 'HUG';
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H4 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      col.appendChild(t);
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      col.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
    }
    return { id: section.id, name: section.name };
  `;
}
