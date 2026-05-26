/**
 * @file features-25.ts
 * @description Schwarzgewalt Features-25 — Title + see all link + 4 image columns
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures25(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-25: Title + see all link + 4 image columns
    const section = figma.createFrame();
    section.name = 'features-25';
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
    heading.characters = 'There is a feature for everyone';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    heading.textAlignHorizontal = 'CENTER';
    section.appendChild(heading);
    const linkFrame = figma.createFrame();
    linkFrame.name = "Link/Appearance=default, State=default";
    section.appendChild(linkFrame);
    linkFrame.layoutSizingVertical = 'HUG';
    const linkText = figma.createText();
    linkText.name = 'label';
    linkText.characters = 'See all features \\u2192';
    await ApplyTextStyle(linkText, "B1 Regular");
    await ApplyFill(linkText, "color/primary/500", { r: 0.0, g: 0.48, b: 1.0 });
    linkFrame.appendChild(linkText);
    const row = figma.createFrame();
    row.name = 'features-row';
    row.layoutMode = 'HORIZONTAL';
    row.primaryAxisSizingMode = 'AUTO';
    row.counterAxisSizingMode = 'AUTO';
    row.primaryAxisAlignItems = 'CENTER';
    row.counterAxisAlignItems = 'MIN';
    row.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(row, "itemSpacing", "spacing/space/4");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = 'FILL';
    row.layoutSizingVertical = 'HUG';
    const features = ['Feature One', 'Feature Two', 'Feature Three', 'Feature Four'];
    for (const title of features) {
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
      const img = figma.createRectangle();
      img.name = 'image';
      img.resize(240, 160);
      img.cornerRadius = 8;
      await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      col.appendChild(img);
      img.layoutSizingHorizontal = 'FILL';
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H5 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      t.textAlignHorizontal = 'CENTER';
      col.appendChild(t);
    }
    return { id: section.id, name: section.name };
  `;
}
