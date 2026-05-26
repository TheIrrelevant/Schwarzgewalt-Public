/**
 * @file blog-01.ts
 * @description Schwarzgewalt Blog-01 -- single centered blog card with image, date, title and excerpt
 * @category Blog
 * @author Amelia
 * @created 2026-05-07
 * @source HyperUI marketing/blog-cards/1.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildBlog01(rootFrameId: string): string {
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
    section.name = 'blog-01';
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
    section.paddingLeft = 150;
    section.paddingRight = 150;
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;

    const card = figma.createFrame();
    card.name = "Card";
    section.appendChild(card);
    card.layoutSizingHorizontal = 'FIXED';
    card.layoutSizingVertical = 'HUG';

    const image = figma.createRectangle();
    image.name = 'image';
    image.resize(448, 224);
    await ApplyFill(image, "color/neutral/200", { r: 0.9, g: 0.9, b: 0.9 });
    card.appendChild(image);
    image.layoutSizingHorizontal = 'FILL';
    image.layoutSizingVertical = 'FIXED';

    const body = figma.createFrame();
    body.name = 'body';
    body.layoutMode = 'VERTICAL';
    body.primaryAxisSizingMode = 'AUTO';
    body.counterAxisSizingMode = 'FIXED';
    body.paddingTop = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(body, "paddingTop", "spacing/space/3");
    body.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(body, "paddingBottom", "spacing/space/3");
    body.paddingLeft = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(body, "paddingLeft", "spacing/space/3");
    body.paddingRight = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(body, "paddingRight", "spacing/space/3");
    body.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(body, "itemSpacing", "spacing/space/1");
    await ApplyFill(body, "color/utility/background", { r: 1, g: 1, b: 1 });
    card.appendChild(body);
    body.layoutSizingHorizontal = 'FILL';
    body.layoutSizingVertical = 'HUG';

    const date = figma.createText();
    date.name = 'eyebrow';
    date.fontName = { family: 'Inter', style: 'Regular' };
    date.characters = '10th Oct 2022';
    await ApplyTextStyle(date, "Caption Regular");
    await ApplyFill(date, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    body.appendChild(date);
    date.layoutSizingHorizontal = 'FILL';

    const title = figma.createText();
    title.name = 'heading';
    title.fontName = { family: 'Inter', style: 'Bold' };
    title.characters = 'How to position your furniture for positivity';
    await ApplyTextStyle(title, "H5 Headline");
    await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    body.appendChild(title);
    title.layoutSizingHorizontal = 'FILL';

    const excerpt = figma.createText();
    excerpt.name = 'description';
    excerpt.fontName = { family: 'Inter', style: 'Regular' };
    excerpt.characters = 'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Recusandae dolores, possimus pariatur animi temporibus nesciunt praesentium dolore sed nulla ipsum eveniet corporis quidem, mollitia itaque minus soluta, voluptates neque explicabo tempora nisi culpa eius atque dignissimos. Molestias explicabo corporis voluptatem?';
    await ApplyTextStyle(excerpt, "B2 Regular");
    excerpt.lineHeight = { value: 22, unit: "PIXELS" };
    await ApplyFill(excerpt, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    body.appendChild(excerpt);
    excerpt.layoutSizingHorizontal = 'FILL';

    root.appendChild(section);

    // Manual hydration so we can resize the resulting Card instance.
    // Return shape differs from the canonical pattern so the preprocessor
    // does NOT inject a second HydrateDesignSystemComponents call.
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
