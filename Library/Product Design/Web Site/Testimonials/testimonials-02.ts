/**
 * @file testimonials-02.ts
 * @description Schwarzgewalt Testimonials-02 — box with circular avatar left + quote + name/title right
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials02(rootFrameId: string): string {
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
    section.name = "testimonials-02";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const box = figma.createFrame();
    box.name = "testimonial-box";
    box.layoutMode = "HORIZONTAL";
    box.primaryAxisSizingMode = "AUTO";
    box.counterAxisSizingMode = "AUTO";
    box.primaryAxisAlignItems = "CENTER";
    box.counterAxisAlignItems = "CENTER";
    box.paddingTop = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(box, "paddingTop", "spacing/space/6");
    box.paddingBottom = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(box, "paddingBottom", "spacing/space/6");
    box.paddingLeft = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(box, "paddingLeft", "spacing/space/6");
    box.paddingRight = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(box, "paddingRight", "spacing/space/6");
    box.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(box, "itemSpacing", "spacing/space/6");
    box.cornerRadius = 8;
    await ApplyFill(box, "color/neutral/50", { r: 0.97, g: 0.97, b: 0.97 });
    section.appendChild(box);
    box.layoutSizingHorizontal = "FILL";
    const avatar = figma.createEllipse();
    avatar.name = "image";
    const __avatar02Size = ResolveTokenValue("sizing/image/md", 96);
    avatar.resize(__avatar02Size, __avatar02Size);
    await BindToken(avatar, "width", "sizing/image/md");
    await BindToken(avatar, "height", "sizing/image/md");
    await ApplyFill(avatar, "color/neutral/200", { r: 0.9, g: 0.9, b: 0.9 });
    box.appendChild(avatar);
    avatar.layoutSizingHorizontal = "FIXED";
    avatar.layoutSizingVertical = "FIXED";
    const content = figma.createFrame();
    content.name = "content";
    content.layoutMode = "VERTICAL";
    content.primaryAxisSizingMode = "AUTO";
    content.counterAxisSizingMode = "AUTO";
    content.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(content, "itemSpacing", "spacing/space/3");
    content.fills = [];
    box.appendChild(content);
    content.layoutSizingHorizontal = "FILL";
    const quote = figma.createText();
    quote.name = "quote";
    quote.fontName = { family: "Inter", style: "Regular" };
    quote.characters = "\\u201CEven the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life One day however a small line of blind text by the name of Lorem Ipsum decided to leave for the far World of Grammar.\\u201D";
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
    content.appendChild(personRole);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
