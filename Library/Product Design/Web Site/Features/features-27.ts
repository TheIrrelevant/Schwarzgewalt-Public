/**
 * @file features-27.ts
 * @description Schwarzgewalt Features-27 — Title + large image + 2 horizontal icon cards
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures27(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-27: Title + large image + 2 horizontal icon cards
    const section = figma.createFrame();
    section.name = 'features-27';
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
    heading.characters = 'Schwarzgewalt Design Blocks';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    heading.textAlignHorizontal = 'CENTER';
    section.appendChild(heading);
    const img = figma.createRectangle();
    img.name = 'image';
    img.resize(700, 350);
    img.cornerRadius = 8;
    await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(img);
    const row = figma.createFrame();
    row.name = 'features-row';
    row.layoutMode = 'HORIZONTAL';
    row.primaryAxisSizingMode = 'AUTO';
    row.counterAxisSizingMode = 'AUTO';
    row.primaryAxisAlignItems = 'CENTER';
    row.counterAxisAlignItems = 'MIN';
    row.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(row, "itemSpacing", "spacing/space/8");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = 'FILL';
    row.layoutSizingVertical = 'HUG';
    const features = [
      ['Feature One', 'Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life.'],
      ['Feature Two', 'Separated they live in Bookmarksgrove, right at the coast of the Semantics, a large language ocean.'],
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
