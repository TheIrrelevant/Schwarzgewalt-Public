/**
 * @file features-05.ts
 * @description Schwarzgewalt Features-05 — Text left (title + lead + 2 features), image right
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures05(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-05: Text left (title + lead + 2 features), image right
    const section = figma.createFrame();
    section.name = 'features-05';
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
    // Left content
    const left = figma.createFrame();
    left.name = 'content';
    left.layoutMode = 'VERTICAL';
    left.primaryAxisSizingMode = 'AUTO';
    left.counterAxisSizingMode = 'AUTO';
    left.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(left, "itemSpacing", "spacing/space/4");
    left.fills = [];
    section.appendChild(left);
    left.layoutSizingHorizontal = 'FILL';
    left.layoutSizingVertical = 'HUG';
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Design Blocks';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    left.appendChild(heading);
    const lead = figma.createText();
    lead.name = 'lead';
    lead.characters = 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.';
    await ApplyTextStyle(lead, "B1 Regular");
    left.appendChild(lead);
    lead.layoutSizingHorizontal = 'FILL';
    // Mini features row
    const miniRow = figma.createFrame();
    miniRow.name = 'mini-features';
    miniRow.layoutMode = 'HORIZONTAL';
    miniRow.primaryAxisSizingMode = 'AUTO';
    miniRow.counterAxisSizingMode = 'AUTO';
    miniRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(miniRow, "itemSpacing", "spacing/space/4");
    miniRow.fills = [];
    left.appendChild(miniRow);
    miniRow.layoutSizingHorizontal = 'FILL';
    miniRow.layoutSizingVertical = 'HUG';
    const minis = [
      ['Feature One', 'A small river named Duden flows'],
      ['Feature Two', 'Separated they live in Bookmarksgrove'],
    ];
    for (const [title, desc] of minis) {
      const mini = figma.createFrame();
      mini.name = title;
      mini.layoutMode = 'VERTICAL';
      mini.primaryAxisSizingMode = 'AUTO';
      mini.counterAxisSizingMode = 'AUTO';
      mini.itemSpacing = 4;
      mini.fills = [];
      miniRow.appendChild(mini);
      mini.layoutSizingHorizontal = 'FILL';
      mini.layoutSizingVertical = 'HUG';
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "B1 Regular");
      t.fontName = { family: 'Inter', style: 'Bold' };
      mini.appendChild(t);
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      mini.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
    }
    // Right image placeholder
    const img = figma.createRectangle();
    img.name = 'image';
    img.resize(480, 360);
    img.cornerRadius = 8;
    await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(img);
    return { id: section.id, name: section.name };
  `;
}
