/**
 * @file testimonials-01.ts
 * @description Schwarzgewalt Testimonials-01 — quote + person name/title on left, circular avatar on right
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials01(rootFrameId: string): string {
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
    section.name = "testimonials-01";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const content = figma.createFrame();
    content.name = "content";
    content.layoutMode = "VERTICAL";
    content.primaryAxisSizingMode = "AUTO";
    content.counterAxisSizingMode = "AUTO";
    content.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(content, "itemSpacing", "spacing/space/3");
    content.fills = [];
    section.appendChild(content);
    content.layoutSizingHorizontal = "FILL";
    const quote = figma.createText();
    quote.name = "quote";
    quote.fontName = { family: "Inter", style: "Regular" };
    quote.characters = "\\u201CFar far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.\\u201D";
    await ApplyTextStyle(quote, "B1 Regular");
    quote.textAutoResize = "WIDTH_AND_HEIGHT";
    await ApplyFill(quote, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    content.appendChild(quote);
    quote.layoutSizingHorizontal = "FILL";
    const attribution = figma.createFrame();
    attribution.name = "attribution";
    attribution.layoutMode = "HORIZONTAL";
    attribution.primaryAxisSizingMode = "AUTO";
    attribution.counterAxisSizingMode = "AUTO";
    attribution.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(attribution, "itemSpacing", "spacing/space/2");
    attribution.fills = [];
    content.appendChild(attribution);
    const personName = figma.createText();
    personName.name = "name";
    personName.fontName = { family: "Inter", style: "Bold" };
    personName.characters = "Person Name";
    await ApplyTextStyle(personName, "B1 Regular");
    await ApplyFill(personName, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    attribution.appendChild(personName);
    const personRole = figma.createText();
    personRole.name = "role";
    personRole.fontName = { family: "Inter", style: "Italic" };
    personRole.characters = "Co-founder at Company";
    await ApplyTextStyle(personRole, "B1 Regular");
    await ApplyFill(personRole, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    attribution.appendChild(personRole);
    const avatar = figma.createEllipse();
    avatar.name = "image";
    const __avatarSize = ResolveTokenValue("sizing/image/lg", 128);
    avatar.resize(__avatarSize, __avatarSize);
    await BindToken(avatar, "width", "sizing/image/lg");
    await BindToken(avatar, "height", "sizing/image/lg");
    await ApplyFill(avatar, "color/neutral/200", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(avatar);
    avatar.layoutSizingHorizontal = "FIXED";
    avatar.layoutSizingVertical = "FIXED";
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
