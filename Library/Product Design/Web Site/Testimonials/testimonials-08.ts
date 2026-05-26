/**
 * @file testimonials-08.ts
 * @description Schwarzgewalt Testimonials-08 — heading + 3 columns with logo placeholder, quote, name, company
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials08(rootFrameId: string): string {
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
    section.name = "testimonials-08";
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
    const items = [
      { quote: "\\u201CFar far away, behind the word mountains, far from the countries Vokalia and Consonantia.\\u201D" },
      { quote: "\\u201CSeparated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.\\u201D" },
      { quote: "\\u201CA small river named Duden flows by their place and supplies it with the necessary regelialia.\\u201D" }
    ];
    for (let i = 0; i < items.length; i++) {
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
      const logo = figma.createRectangle();
      logo.name = "logo-" + (i + 1);
      logo.resize(100, 50);
      logo.cornerRadius = 4;
      await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
      col.appendChild(logo);
      const quote = figma.createText();
      quote.name = "quote";
      quote.fontName = { family: "Inter", style: "Regular" };
      quote.characters = items[i].quote;
      await ApplyTextStyle(quote, "H5 Headline");
      quote.textAlignHorizontal = "CENTER";
      quote.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(quote, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      col.appendChild(quote);
      quote.layoutSizingHorizontal = "FILL";
      const personName = figma.createText();
      personName.name = "name";
      personName.fontName = { family: "Inter", style: "Bold" };
      personName.characters = "Person Name";
      await ApplyTextStyle(personName, "H5 Headline");
      personName.textAlignHorizontal = "CENTER";
      await ApplyFill(personName, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      col.appendChild(personName);
      const company = figma.createText();
      company.name = "company";
      company.fontName = { family: "Inter", style: "Regular" };
      company.characters = "Co-founder at Company";
      await ApplyTextStyle(company, "B2 Regular");
      company.textAlignHorizontal = "CENTER";
      await ApplyFill(company, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      col.appendChild(company);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
