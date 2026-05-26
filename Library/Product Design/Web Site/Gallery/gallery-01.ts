/**
 * @file gallery-01.ts
 * @description Schwarzgewalt Gallery-01 -- single hero card centered
 * @category Gallery
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
export function buildGallery01(rootFrameId: string): string {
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
    section.name = 'gallery-01';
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
    section.paddingLeft = 80;
    section.paddingRight = 80;
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;

    const card = figma.createFrame();
    card.name = "Card";
    section.appendChild(card);
    card.layoutSizingHorizontal = 'FILL';
    card.layoutSizingVertical = 'HUG';

    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Studio Visit -- Atelier No. 1';
    await ApplyTextStyle(heading, "H5 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    card.appendChild(heading);

    const description = figma.createText();
    description.name = 'description';
    description.characters = 'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Recusandae dolores, possimus pariatur animi temporibus nesciunt praesentium dolore sed nulla ipsum.';
    await ApplyTextStyle(description, "B2 Regular");
    await ApplyFill(description, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    card.appendChild(description);

    root.appendChild(section);

    await HydrateDesignSystemComponents(section);
    const cards = section.findAll(n => n.name === 'Card' && n.type === 'INSTANCE');
    for (const c of cards) {
      try { c.layoutSizingHorizontal = 'FILL'; } catch (e) {}
      try { c.layoutSizingVertical = 'HUG'; } catch (e) {}
    }
    const __out = { id: section.id, name: section.name };
    return JSON.stringify(__out);
  `;
}
