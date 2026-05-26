/**
 * @file features-01.ts
 * @description Schwarzgewalt Features-01 — 3x2 grid of feature cards, centered text
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures01(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-01: 3x2 grid of feature cards, centered text
    const section = figma.createFrame();
    section.name = 'features-01';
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
      ['Feature 1', 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.'],
      ['Feature 2', 'Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.'],
      ['Feature 3', 'A small river named Duden flows by their place and supplies it with the necessary regelialia.'],
      ['Feature 4', 'It is a paradisematic country, in which roasted parts of sentences fly into your mouth'],
      ['Feature 5', 'Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life One day.'],
      ['Feature 6', 'The Big Oxmox advised her not to do so, because there were thousands of bad Commas, wild Question Marks'],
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
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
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
        title.textAlignHorizontal = 'CENTER';
        card.appendChild(title);
        const desc = figma.createText();
        desc.name = 'description';
        desc.characters = features[idx][1];
        await ApplyTextStyle(desc, "B2 Regular");
        desc.textAlignHorizontal = 'CENTER';
        card.appendChild(desc);
        desc.layoutSizingHorizontal = 'FILL';
      }
    }
    return { id: section.id, name: section.name };
  `;
}
