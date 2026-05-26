/**
 * @file features-06.ts
 * @description Schwarzgewalt Features-06 — Image left, title + 2x2 features right
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures06(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-06: Image left, title + 2x2 features right
    const section = figma.createFrame();
    section.name = 'features-06';
    section.layoutMode = 'HORIZONTAL';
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
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    section.fills = [];
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    // Left image placeholder
    const img = figma.createRectangle();
    img.name = 'image';
    img.resize(480, 360);
    img.cornerRadius = 8;
    await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(img);
    // Right content
    const right = figma.createFrame();
    right.name = 'content';
    right.layoutMode = 'VERTICAL';
    right.primaryAxisSizingMode = 'AUTO';
    right.counterAxisSizingMode = 'AUTO';
    right.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(right, "itemSpacing", "spacing/space/3");
    right.fills = [];
    section.appendChild(right);
    right.layoutSizingHorizontal = 'FILL';
    right.layoutSizingVertical = 'HUG';
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Design Blocks';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    right.appendChild(heading);
    const features = [
      ['Feature One', 'Far far away, behind the word mountains'],
      ['Feature Two', 'Separated they live in Bookmarksgrove'],
      ['Feature Three', 'A small river named Duden flows by me'],
      ['Feature Four', 'Separated they live in Bookmarksgrove'],
    ];
    for (let r = 0; r < 2; r++) {
      const row = figma.createFrame();
      row.name = 'row-' + (r + 1);
      row.layoutMode = 'HORIZONTAL';
      row.primaryAxisSizingMode = 'AUTO';
      row.counterAxisSizingMode = 'AUTO';
      row.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(row, "itemSpacing", "spacing/space/4");
      row.fills = [];
      right.appendChild(row);
      row.layoutSizingHorizontal = 'FILL';
      row.layoutSizingVertical = 'HUG';
      for (let c = 0; c < 2; c++) {
        const idx = r * 2 + c;
        const feat = figma.createFrame();
        feat.name = features[idx][0];
        feat.layoutMode = 'VERTICAL';
        feat.primaryAxisSizingMode = 'AUTO';
        feat.counterAxisSizingMode = 'AUTO';
        feat.itemSpacing = 4;
        feat.fills = [];
        row.appendChild(feat);
        feat.layoutSizingHorizontal = 'FILL';
        feat.layoutSizingVertical = 'HUG';
        const t = figma.createText();
        t.name = 'title';
        t.characters = features[idx][0];
        await ApplyTextStyle(t, "B1 Regular");
        t.fontName = { family: 'Inter', style: 'Bold' };
        feat.appendChild(t);
        const d = figma.createText();
        d.name = 'description';
        d.characters = features[idx][1];
        await ApplyTextStyle(d, "B2 Regular");
        feat.appendChild(d);
        d.layoutSizingHorizontal = 'FILL';
      }
    }
    return { id: section.id, name: section.name };
  `;
}
