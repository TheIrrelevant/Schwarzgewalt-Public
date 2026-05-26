/**
 * @file features-18.ts
 * @description Schwarzgewalt Features-18 — Title + 3 icon columns + large image below
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures18(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-18: Title + 3 icon columns + large image below
    const section = figma.createFrame();
    section.name = 'features-18';
    section.layoutMode = 'VERTICAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'CENTER';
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
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Features';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    heading.textAlignHorizontal = 'CENTER';
    section.appendChild(heading);
    // 3 icon columns
    const row = figma.createFrame();
    row.name = 'features-row';
    row.layoutMode = 'HORIZONTAL';
    row.primaryAxisSizingMode = 'AUTO';
    row.counterAxisSizingMode = 'AUTO';
    row.primaryAxisAlignItems = 'CENTER';
    row.counterAxisAlignItems = 'MIN';
    row.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(row, "itemSpacing", "spacing/space/6");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = 'FILL';
    row.layoutSizingVertical = 'HUG';
    const features = [
      ['Feature One', 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts'],
      ['Feature Two', 'Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean. '],
      ['Feature Three', 'A small river named Duden flows by their place and supplies it with the necessary regelialia. It is a paradisematic country,'],
    ];
    for (const [title, desc] of features) {
      const col = figma.createFrame();
      col.name = title;
      col.layoutMode = 'VERTICAL';
      col.primaryAxisSizingMode = 'AUTO';
      col.counterAxisSizingMode = 'AUTO';
      col.primaryAxisAlignItems = 'CENTER';
      col.counterAxisAlignItems = 'CENTER';
      col.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(col, "itemSpacing", "spacing/space/2");
      col.fills = [];
      row.appendChild(col);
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
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      d.textAlignHorizontal = 'CENTER';
      col.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
    }
    // Large image
    const img = figma.createRectangle();
    img.name = 'image';
    img.resize(800, 400);
    img.cornerRadius = 8;
    await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(img);
    return { id: section.id, name: section.name };
  `;
}
