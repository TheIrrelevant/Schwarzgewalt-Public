/**
 * @file features-26.ts
 * @description Schwarzgewalt Features-26 — Top (title+lead left, image right) + bottom 4 columns
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures26(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-26: Top (title+lead left, image right) + bottom 4 columns
    const section = figma.createFrame();
    section.name = 'features-26';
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
    // Top row
    const topRow = figma.createFrame();
    topRow.name = 'intro';
    topRow.layoutMode = 'HORIZONTAL';
    topRow.primaryAxisSizingMode = 'AUTO';
    topRow.counterAxisSizingMode = 'AUTO';
    topRow.primaryAxisAlignItems = 'SPACE_BETWEEN';
    topRow.counterAxisAlignItems = 'CENTER';
    topRow.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(topRow, "itemSpacing", "spacing/space/8");
    topRow.fills = [];
    section.appendChild(topRow);
    topRow.layoutSizingHorizontal = 'FILL';
    topRow.layoutSizingVertical = 'HUG';
    const textCol = figma.createFrame();
    textCol.name = 'text-content';
    textCol.layoutMode = 'VERTICAL';
    textCol.primaryAxisSizingMode = 'AUTO';
    textCol.counterAxisSizingMode = 'AUTO';
    textCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(textCol, "itemSpacing", "spacing/space/2");
    textCol.fills = [];
    topRow.appendChild(textCol);
    textCol.layoutSizingHorizontal = 'FILL';
    textCol.layoutSizingVertical = 'HUG';
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Schwarzgewalt Design Blocks';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    textCol.appendChild(heading);
    const lead = figma.createText();
    lead.name = 'lead';
    lead.characters = 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.';
    await ApplyTextStyle(lead, "B1 Regular");
    textCol.appendChild(lead);
    lead.layoutSizingHorizontal = 'FILL';
    const img = figma.createRectangle();
    img.name = 'image';
    img.resize(300, 250);
    img.cornerRadius = 8;
    await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    topRow.appendChild(img);
    // Bottom 4 columns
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
      ['Feature One', 'Separated they live in Bookmarksgrove right at the coast of the Semantics, a large ocean.'],
      ['Feature Two', 'A small river named Duden flows by their place and supplies it with the necessary regelialia.'],
      ['Feature Three', 'It is a paradisematic country, in which roasted parts of sentences fly into your mouth.'],
      ['Feature Four', 'Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life.'],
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
      row.appendChild(col);
      col.layoutSizingHorizontal = 'FILL';
      col.layoutSizingVertical = 'HUG';
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H5 Headline");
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
