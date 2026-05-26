/**
 * @file testimonials-05.ts
 * @description Schwarzgewalt Testimonials-05 — 2 side-by-side containers with fill, each with rounded image left + quote + name/title right
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials05(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Italic" });
    const section = figma.createFrame();
    section.name = "testimonials-05";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "MIN";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const quotes = [
      "\\u201CEven the all-powerful Pointing has no control about day however a small line of blind text by the name of Lorem Ipsum decided to leave for the far World of Grammar.\\u201D",
      "\\u201CFar far away, behind the word mountains, far from the countries Vokalia and Consonantia. Separated they at the coast of the Semantics, a large language ocean.\\u201D"
    ];
    for (let i = 0; i < 2; i++) {
      const container = figma.createFrame();
      container.name = "testimonial-" + (i + 1);
      container.layoutMode = "HORIZONTAL";
      container.primaryAxisSizingMode = "AUTO";
      container.counterAxisSizingMode = "AUTO";
      container.primaryAxisAlignItems = "MIN";
      container.counterAxisAlignItems = "MIN";
      container.paddingTop = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingTop", "spacing/space/4");
      container.paddingBottom = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingBottom", "spacing/space/4");
      container.paddingLeft = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingLeft", "spacing/space/4");
      container.paddingRight = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingRight", "spacing/space/4");
      container.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(container, "itemSpacing", "spacing/space/3");
      await ApplyFill(container, "color/neutral/50", { r: 0.97, g: 0.97, b: 0.97 });
      section.appendChild(container);
      container.layoutSizingHorizontal = "FILL";
      const image = figma.createRectangle();
      image.name = "image";
      image.resize(120, 140);
      image.cornerRadius = 8;
      await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      container.appendChild(image);
      const content = figma.createFrame();
      content.name = "content";
      content.layoutMode = "VERTICAL";
      content.primaryAxisSizingMode = "AUTO";
      content.counterAxisSizingMode = "AUTO";
      content.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(content, "itemSpacing", "spacing/space/3");
      content.fills = [];
      container.appendChild(content);
      content.layoutSizingHorizontal = "FILL";
      const quote = figma.createText();
      quote.name = "quote";
      quote.fontName = { family: "Inter", style: "Regular" };
      quote.characters = quotes[i];
      await ApplyTextStyle(quote, "B1 Regular");
      quote.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(quote, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      content.appendChild(quote);
      quote.layoutSizingHorizontal = "FILL";
      const personName = figma.createText();
      personName.name = "name";
      personName.fontName = { family: "Inter", style: "Bold" };
      personName.characters = "Person Name";
      await ApplyTextStyle(personName, "H5 Headline");
      await ApplyFill(personName, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      content.appendChild(personName);
      const personRole = figma.createText();
      personRole.name = "role";
      personRole.fontName = { family: "Inter", style: "Italic" };
      personRole.characters = "Co-founder at Company";
      await ApplyTextStyle(personRole, "B2 Regular");
      await ApplyFill(personRole, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      content.appendChild(personRole);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
