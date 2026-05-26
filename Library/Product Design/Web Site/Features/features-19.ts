/**
 * @file features-19.ts
 * @description Schwarzgewalt Features-19 — Title + lead + 3 columns (image + title + description)
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures19(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-19: Title + lead + 3 columns (image + title + description)
    const section = figma.createFrame();
    section.name = 'features-19';
    section.layoutMode = 'VERTICAL';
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
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Schwarzgewalt Design Blocks';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    section.appendChild(heading);
    const lead = figma.createText();
    lead.name = 'lead';
    lead.characters = 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.';
    await ApplyTextStyle(lead, "B1 Regular");
    section.appendChild(lead);
    lead.layoutSizingHorizontal = 'FILL';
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
      ['Feature One', 'Far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.'],
      ['Feature Two', 'It is a paradisematic country, in which roasted parts of sentences fly into your mouth. Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life.'],
      ['Feature Three', 'The Big Oxmox advised her not to do so, because there were thousands of bad Commas, wild Question Marks and devious Semikoli, but the Little Blind Text didn\\'t listen.'],
    ];
    for (const [title, desc] of features) {
      const col = figma.createFrame();
      col.name = title;
      col.layoutMode = 'VERTICAL';
      col.primaryAxisSizingMode = 'AUTO';
      col.counterAxisSizingMode = 'AUTO';
      col.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(col, "itemSpacing", "spacing/space/2");
      col.fills = [];
      row.appendChild(col);
      col.layoutSizingHorizontal = 'FILL';
      col.layoutSizingVertical = 'HUG';
      const img = figma.createRectangle();
      img.name = 'image';
      img.resize(300, 180);
      img.cornerRadius = 8;
      await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      col.appendChild(img);
      img.layoutSizingHorizontal = 'FILL';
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
