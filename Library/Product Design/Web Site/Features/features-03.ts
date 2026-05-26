/**
 * @file features-03.ts
 * @description Schwarzgewalt Features-03 — Title + 2x2 grid, left-aligned
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures03(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-03: Title + 2x2 grid, left-aligned
    const section = figma.createFrame();
    section.name = 'features-03';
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
    // Title
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Features';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    heading.textAlignHorizontal = 'CENTER';
    section.appendChild(heading);
    const features = [
      ['Feature One', 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.'],
      ['Feature Two', 'Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life One day however a small line.'],
      ['Feature Three', 'On her way she met a copy. The copy warned the Little Blind Text, that where it came from it would have been rewritten a thousand times.'],
      ['Feature Four', 'A small river named Duden flows by their place far far away, behind the word mountains, far from the countries Vokalia and Consonantia.'],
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
      for (let c = 0; c < 2; c++) {
        const idx = r * 2 + c;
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
        await ApplyTextStyle(desc, "B1 Regular");
        card.appendChild(desc);
        desc.layoutSizingHorizontal = 'FILL';
      }
    }
    return { id: section.id, name: section.name };
  `;
}
