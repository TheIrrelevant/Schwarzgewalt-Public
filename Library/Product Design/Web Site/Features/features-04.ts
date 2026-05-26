/**
 * @file features-04.ts
 * @description Schwarzgewalt Features-04 — Dark bg, title + 3 white cards with Learn More
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures04(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-04: Dark bg, title + 3 white cards with Learn More
    const section = figma.createFrame();
    section.name = 'features-04';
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
    await ApplyFill(section, "color/utility/foreground", { r: 0.13, g: 0.13, b: 0.13 });
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    // Title
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Schwarzgewalt Design Blocks';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    heading.textAlignHorizontal = 'CENTER';
    await ApplyFill(heading, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(heading);
    // Cards row
    const row = figma.createFrame();
    row.name = 'cards';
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
    const cards = [
      ['Feature 1', 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.'],
      ['Feature 2', 'Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.'],
      ['Feature 3', 'A small river named Duden flows by their place and supplies it with the necessary regelialia.'],
    ];
    let cardIndex = 0;
    for (const [title, desc] of cards) {
      cardIndex++;
      const card = figma.createFrame();
      card.name = "Card";
      row.appendChild(card);
      card.layoutSizingHorizontal = 'FILL';
      card.layoutSizingVertical = 'HUG';
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H4 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      t.textAlignHorizontal = 'CENTER';
      card.appendChild(t);
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      d.textAlignHorizontal = 'CENTER';
      card.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
      const link = figma.createText();
      link.name = "Link/Appearance=default, State=default";
      link.characters = 'Learn More →';
      await ApplyTextStyle(link, "B2 Regular");
      card.appendChild(link);
    }
    return { id: section.id, name: section.name };
  `;
}
