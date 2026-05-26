/**
 * @file features-02.ts
 * @description Schwarzgewalt Features-02 — 4x2 grid, left-aligned feature cards
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures02(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-02: 4x2 grid, left-aligned feature cards
    const section = figma.createFrame();
    section.name = 'features-02';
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
    section.itemSpacing = ResolveTokenValue("spacing/space/5", 40);
    await BindToken(section, "itemSpacing", "spacing/space/5");
    section.fills = [];
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    const features = [
      ['Feature 1', 'Far far away, behind the word mountains, far from the countries Vokalia.'],
      ['Feature 2', 'Separated they live in Bookmarksgrove right at the coast of the.'],
      ['Feature 3', 'A small river named Duden flows by their place and supplies it with.'],
      ['Feature 4', "But nothing the copy said could convince her and so it didn't take long"],
      ['Feature 5', 'Far far away, behind the word mountains, far from the countries Vokalia.'],
      ['Feature 6', 'Separated they live in Bookmarksgrove right at the coast of the.'],
      ['Feature 7', 'A small river named Duden flows by their place and supplies it with.'],
      ['Feature 8', "But nothing the copy said could convince her and so it didn't take long"],
    ];
    for (let r = 0; r < 2; r++) {
      const row = figma.createFrame();
      row.name = 'row-' + (r + 1);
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
      for (let c = 0; c < 4; c++) {
        const idx = r * 4 + c;
        const card = figma.createFrame();
        card.name = "Card";
        row.appendChild(card);
        card.layoutSizingHorizontal = 'FILL';
        card.layoutSizingVertical = 'HUG';
        const title = figma.createText();
        title.name = 'title';
        title.characters = features[idx][0];
        await ApplyTextStyle(title, "H5 Headline");
        title.fontName = { family: 'Inter', style: 'Bold' };
        card.appendChild(title);
        const desc = figma.createText();
        desc.name = 'description';
        desc.characters = features[idx][1];
        await ApplyTextStyle(desc, "B2 Regular");
        card.appendChild(desc);
        desc.layoutSizingHorizontal = 'FILL';
      }
    }
    return { id: section.id, name: section.name };
  `;
}
