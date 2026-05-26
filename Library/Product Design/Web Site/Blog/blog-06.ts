/**
 * @file blog-06.ts
 * @description Schwarzgewalt Blog-06 -- artistic horizontal card with rotated date, image, title, excerpt and call to action
 * @category Blog
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/blog-cards/6.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildBlog06(rootFrameId: string): string {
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
    section.name = 'blog-06';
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
    // outer pad = (1440 - max-w-3xl=768) / 2
    section.paddingLeft = 336;
    section.paddingRight = 336;
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;

    const card = figma.createFrame();
    card.name = "Card";
    section.appendChild(card);
    card.layoutSizingHorizontal = 'FIXED';
    card.layoutSizingVertical = 'HUG';

    const eyebrow = figma.createText();
    eyebrow.name = 'eyebrow';
    eyebrow.characters = 'Oct 10 - 2022';
    await ApplyTextStyle(eyebrow, "Overline Medium");
    await ApplyFill(eyebrow, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    card.appendChild(eyebrow);

    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Finding the right guitar for your style -- 5 tips';
    await ApplyTextStyle(heading, "H5 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    card.appendChild(heading);

    const description = figma.createText();
    description.name = 'description';
    description.characters = 'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Recusandae dolores, possimus pariatur animi temporibus nesciunt praesentium dolore sed nulla ipsum eveniet corporis quidem, mollitia itaque minus soluta, voluptates neque explicabo tempora nisi culpa eius atque dignissimos.';
    await ApplyTextStyle(description, "B2 Regular");
    await ApplyFill(description, "color/neutral/900", { r: 0.25, g: 0.25, b: 0.25 });
    card.appendChild(description);

    const primaryAction = figma.createText();
    primaryAction.name = 'primary action';
    primaryAction.characters = 'Read Blog';
    await ApplyTextStyle(primaryAction, "Button Medium");
    await ApplyFill(primaryAction, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    card.appendChild(primaryAction);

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
