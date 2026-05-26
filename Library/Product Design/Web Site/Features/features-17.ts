/**
 * @file features-17.ts
 * @description Schwarzgewalt Features-17 — Title + lead + large image + 3 horizontal icon cards below
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures17(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-17: Title + lead + large image + 3 horizontal icon cards below
    const section = figma.createFrame();
    section.name = 'features-17';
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
    const img = figma.createRectangle();
    img.name = 'image';
    img.resize(900, 400);
    img.cornerRadius = 8;
    await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(img);
    // 3 horizontal icon cards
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
      ['Feature One', 'Far far away, behind the word mountains, far from the countries'],
      ['Feature Two', 'Separated they live in Bookmarksgrove right at the coast'],
      ['Feature Three', 'A small river named Duden flows by their place and supplies it'],
    ];
    for (const [title, desc] of features) {
      const card = figma.createFrame();
      card.name = "Card";
      row.appendChild(card);
      card.layoutSizingHorizontal = 'FILL';
      card.layoutSizingVertical = 'HUG';
      const icon = await CreateIconInstance("sparkles");
      icon.name = "Icon/sparkles";
      icon.resize(48, 48);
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
      t.characters = title;
      await ApplyTextStyle(t, "H5 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      textGroup.appendChild(t);
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      textGroup.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
    }
    return { id: section.id, name: section.name };
  `;
}
