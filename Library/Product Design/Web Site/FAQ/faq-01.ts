/**
 * @file faq-01.ts
 * @description Schwarzgewalt FAQ-01 -- bordered cards with chevron, three rows
 * @category FAQ
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/faqs/1.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildFaq01(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });

    const section = figma.createFrame();
    section.name = 'faq-01';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = 'VERTICAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'CENTER';
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    // outer pad = (1440 - max-w-3xl=768) / 2
    section.paddingLeft = 336;
    section.paddingRight = 336;
    section.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(section, "itemSpacing", "spacing/space/2");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;

    const questions = [
      ['Lorem ipsum dolor sit amet consectetur adipisicing?', 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ab hic veritatis molestias culpa in, recusandae laboriosam neque aliquid libero nesciunt voluptate dicta quo officiis explicabo consequuntur distinctio corporis earum similique!'],
      ['Lorem ipsum dolor sit amet consectetur adipisicing?', 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ab hic veritatis molestias culpa in, recusandae laboriosam neque aliquid libero nesciunt voluptate dicta quo officiis explicabo consequuntur distinctio corporis earum similique!'],
      ['Lorem ipsum dolor sit amet consectetur adipisicing?', 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ab hic veritatis molestias culpa in, recusandae laboriosam neque aliquid libero nesciunt voluptate dicta quo officiis explicabo consequuntur distinctio corporis earum similique!'],
    ];
    for (let i = 0; i < questions.length; i++) {
      const item = figma.createFrame();
      item.name = 'faq-item-' + (i + 1);
      item.layoutMode = 'VERTICAL';
      item.primaryAxisSizingMode = 'AUTO';
      item.counterAxisSizingMode = 'AUTO';
      item.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(item, "itemSpacing", "spacing/space/2");
      item.paddingTop = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(item, "paddingTop", "spacing/space/2");
      item.paddingBottom = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(item, "paddingBottom", "spacing/space/2");
      item.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(item, "paddingLeft", "spacing/space/2");
      item.paddingRight = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(item, "paddingRight", "spacing/space/2");
      item.cornerRadius = ResolveTokenValue("shape/corner/md", 6);
      await BindToken(item, "topLeftRadius", "shape/corner/md");
      await BindToken(item, "topRightRadius", "shape/corner/md");
      await BindToken(item, "bottomLeftRadius", "shape/corner/md");
      await BindToken(item, "bottomRightRadius", "shape/corner/md");
      item.strokes = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
      item.strokeWeight = ResolveTokenValue("border/width/thin", 1);
      await BindStrokeColor(item, "color/utility/outline");
      await ApplyFill(item, "color/neutral/50", { r: 0.97, g: 0.97, b: 0.97 });
      section.appendChild(item);
      item.layoutSizingHorizontal = 'FILL';
      item.layoutSizingVertical = 'HUG';

      const summary = figma.createFrame();
      summary.name = 'summary';
      summary.layoutMode = 'HORIZONTAL';
      summary.primaryAxisSizingMode = 'AUTO';
      summary.counterAxisSizingMode = 'AUTO';
      summary.primaryAxisAlignItems = 'SPACE_BETWEEN';
      summary.counterAxisAlignItems = 'CENTER';
      summary.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(summary, "itemSpacing", "spacing/space/1");
      summary.fills = [];
      item.appendChild(summary);
      summary.layoutSizingHorizontal = 'FILL';
      summary.layoutSizingVertical = 'HUG';

      const heading = figma.createText();
      heading.name = 'heading';
      heading.characters = questions[i][0];
      await ApplyTextStyle(heading, "H5 Headline");
      await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      summary.appendChild(heading);
      heading.layoutSizingHorizontal = 'FILL';

      try {
        const chevron = await CreateIconInstance("chevron-down");
        chevron.name = 'chevron';
        summary.appendChild(chevron);
      } catch (e) { /* icon missing -- skip */ }

      const description = figma.createText();
      description.name = 'description';
      description.characters = questions[i][1];
      await ApplyTextStyle(description, "B2 Regular");
      await ApplyFill(description, "color/neutral/900", { r: 0.25, g: 0.25, b: 0.25 });
      item.appendChild(description);
      description.layoutSizingHorizontal = 'FILL';
    }

    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
