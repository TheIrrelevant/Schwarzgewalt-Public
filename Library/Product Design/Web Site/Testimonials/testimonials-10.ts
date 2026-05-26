/**
 * @file testimonials-10.ts
 * @description Schwarzgewalt Testimonials-10 — heading + 3 columns with quote, small circular avatar, name, company
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials10(rootFrameId: string): string {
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
    const section = figma.createFrame();
    section.name = "testimonials-10";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "itemSpacing", "spacing/space/6");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Testimonials";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const row = figma.createFrame();
    row.name = "testimonials";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.primaryAxisAlignItems = "CENTER";
    row.counterAxisAlignItems = "MIN";
    row.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(row, "itemSpacing", "spacing/space/6");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = "FILL";
    const quotes = [
      "\\u201CFar far away, behind the word mountains, far from the countries Vokalia and Consonantia.\\u201D",
      "\\u201CSeparated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.\\u201D",
      "\\u201CA small river named Duden flows by their place and supplies it with the necessary regelialia.\\u201D"
    ];
    for (let i = 0; i < 3; i++) {
      const col = figma.createFrame();
      col.name = "testimonial-" + (i + 1);
      col.layoutMode = "VERTICAL";
      col.primaryAxisSizingMode = "AUTO";
      col.counterAxisSizingMode = "AUTO";
      col.primaryAxisAlignItems = "CENTER";
      col.counterAxisAlignItems = "CENTER";
      col.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(col, "itemSpacing", "spacing/space/3");
      col.fills = [];
      row.appendChild(col);
      col.layoutSizingHorizontal = "FILL";
      const quote = figma.createText();
      quote.name = "quote";
      quote.fontName = { family: "Inter", style: "Regular" };
      quote.characters = quotes[i];
      await ApplyTextStyle(quote, "H5 Headline");
      quote.textAlignHorizontal = "CENTER";
      quote.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(quote, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      col.appendChild(quote);
      quote.layoutSizingHorizontal = "FILL";
      const avatar = figma.createEllipse();
      avatar.name = "image";
      const __avatar10Size = ResolveTokenValue("sizing/image/sm", 80);
      avatar.resize(__avatar10Size, __avatar10Size);
      await BindToken(avatar, "width", "sizing/image/sm");
      await BindToken(avatar, "height", "sizing/image/sm");
      await ApplyFill(avatar, "color/neutral/200", { r: 0.9, g: 0.9, b: 0.9 });
      col.appendChild(avatar);
      avatar.layoutSizingHorizontal = "FIXED";
      avatar.layoutSizingVertical = "FIXED";
      const personName = figma.createText();
      personName.name = "name";
      personName.fontName = { family: "Inter", style: "Bold" };
      personName.characters = "Person Name";
      await ApplyTextStyle(personName, "B1 Regular");
      personName.textAlignHorizontal = "CENTER";
      await ApplyFill(personName, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      col.appendChild(personName);
      const company = figma.createText();
      company.name = "company";
      company.fontName = { family: "Inter", style: "Regular" };
      company.characters = "Co-founder, Company";
      await ApplyTextStyle(company, "B2 Regular");
      company.textAlignHorizontal = "CENTER";
      await ApplyFill(company, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      col.appendChild(company);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
