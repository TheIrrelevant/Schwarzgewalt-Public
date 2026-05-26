/**
 * @file features-12.ts
 * @description Schwarzgewalt Features-12 — Title + 4x2 grid, horizontal cards (icon left, text right)
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures12(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-12: Title + 4x2 grid, horizontal cards (icon left, text right)
    const section = figma.createFrame();
    section.name = 'features-12';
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
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Features';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    heading.textAlignHorizontal = 'CENTER';
    section.appendChild(heading);
    const features = [
      ['Feature One', 'Even the all-powerful Pointing has no control about the blind texts'],
      ['Feature Two', 'Separated they live in Bookmarksgrove right at the coast'],
      ['Feature Three', 'A small river named Duden flows by their place and supplies it'],
      ['Feature Four', 'Far far away, behind the word mountains, far from the countries'],
      ['Feature Five', 'On her way she met a copy. The copy warned the Little Blind Text.'],
      ['Feature Six', 'Far far away, behind the word mountains, far from the countries'],
      ['Feature Seven', 'Duden flows by their place far far away, behind the word mountains.'],
      ['Feature Eight', 'Separated they live in Bookmarksgrove right at the coast'],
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
        const icon = await CreateIconInstance("sparkles");
        icon.name = "Icon/sparkles";
        icon.resize(40, 40);
        card.appendChild(icon);
        const textGroup = figma.createFrame();
        textGroup.name = 'text-group';
        textGroup.layoutMode = 'VERTICAL';
        textGroup.primaryAxisSizingMode = 'AUTO';
        textGroup.counterAxisSizingMode = 'AUTO';
        textGroup.itemSpacing = 4;
        textGroup.fills = [];
        card.appendChild(textGroup);
        textGroup.layoutSizingHorizontal = 'FILL';
        textGroup.layoutSizingVertical = 'HUG';
        const t = figma.createText();
        t.name = 'title';
        t.characters = features[idx][0];
        await ApplyTextStyle(t, "H5 Headline");
        t.fontName = { family: 'Inter', style: 'Bold' };
        textGroup.appendChild(t);
        const d = figma.createText();
        d.name = 'description';
        d.characters = features[idx][1];
        await ApplyTextStyle(d, "B2 Regular");
        textGroup.appendChild(d);
        d.layoutSizingHorizontal = 'FILL';
      }
    }
    return { id: section.id, name: section.name };
  `;
}
