/**
 * @file blog-04.ts
 * @description Schwarzgewalt Blog-04 -- gradient border card with date, title and tags
 * @category Blog
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/blog-cards/4.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildBlog04(rootFrameId: string): string {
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
    section.name = 'blog-04';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.layoutMode = 'VERTICAL';
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'CENTER';
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    // outer pad = (1440 - max-w-md=448) / 2
    section.paddingLeft = 496;
    section.paddingRight = 496;
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;

    const card = figma.createFrame();
    card.name = "Card";
    section.appendChild(card);
    card.layoutSizingHorizontal = 'FIXED';
    card.layoutSizingVertical = 'HUG';

    const eyebrow = figma.createText();
    eyebrow.name = 'eyebrow';
    eyebrow.characters = '10th Oct 2022';
    await ApplyTextStyle(eyebrow, "Caption Regular");
    await ApplyFill(eyebrow, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    card.appendChild(eyebrow);

    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'How to center an element using JavaScript and jQuery';
    await ApplyTextStyle(heading, "H5 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    card.appendChild(heading);

    root.appendChild(section);

    await HydrateDesignSystemComponents(section);
    for (const child of section.children) {
      if (child.name === 'Card' && child.type === 'INSTANCE') {
        try { child.layoutSizingHorizontal = 'HUG'; } catch (e) {}
        try { child.layoutSizingVertical = 'HUG'; } catch (e) {}
      }
    }
    const __out = { id: section.id, name: section.name };
    return JSON.stringify(__out);
  `;
}
