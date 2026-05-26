/**
 * @file testimonials-09.ts
 * @description Schwarzgewalt Testimonials-09 — heading + lead + 3 containers with avatar-img + name/role header + quote
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials09(rootFrameId: string): string {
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
    section.name = "testimonials-09";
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
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "A small river named Duden flows by their place and supplies it with the necessary regelialia. Separated they live in Bookmarksgrove right at the coast of the Semantics.";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.textAlignHorizontal = "CENTER";
    lead.textAutoResize = "WIDTH_AND_HEIGHT";
    await ApplyFill(lead, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const row = figma.createFrame();
    row.name = "testimonials";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.primaryAxisAlignItems = "CENTER";
    row.counterAxisAlignItems = "MIN";
    row.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(row, "itemSpacing", "spacing/space/4");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = "FILL";
    const quotes = [
      "\\u201CEven the all-powerful Pointing has no control about the blind texts it is an small line of blind text by the name of Lorem Ipsum decided to leave for the far World of Grammar.\\u201D",
      "\\u201CFar far away, behind the word mountains, far from the countries Vokalia. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.\\u201D",
      "\\u201CSeparated they live in Bookmarksgrove right at the coast of the Semantics, the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.\\u201D"
    ];
    for (let i = 0; i < 3; i++) {
      const container = figma.createFrame();
      container.name = "testimonial-" + (i + 1);
      container.layoutMode = "VERTICAL";
      container.primaryAxisSizingMode = "AUTO";
      container.counterAxisSizingMode = "AUTO";
      container.paddingTop = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingTop", "spacing/space/4");
      container.paddingBottom = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingBottom", "spacing/space/4");
      container.paddingLeft = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(container, "paddingLeft", "spacing/space/3");
      container.paddingRight = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(container, "paddingRight", "spacing/space/3");
      container.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(container, "itemSpacing", "spacing/space/3");
      await ApplyFill(container, "color/neutral/50", { r: 0.97, g: 0.97, b: 0.97 });
      row.appendChild(container);
      container.layoutSizingHorizontal = "FILL";
      const header = figma.createFrame();
      header.name = "header";
      header.layoutMode = "HORIZONTAL";
      header.primaryAxisSizingMode = "AUTO";
      header.counterAxisSizingMode = "AUTO";
      header.primaryAxisAlignItems = "MIN";
      header.counterAxisAlignItems = "CENTER";
      header.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(header, "itemSpacing", "spacing/space/2");
      header.fills = [];
      container.appendChild(header);
      header.layoutSizingHorizontal = "FILL";
      const avatar = figma.createRectangle();
      avatar.name = "image";
      const __avatar09Size = ResolveTokenValue("sizing/image/sm", 80);
      avatar.resize(__avatar09Size, __avatar09Size);
      await BindToken(avatar, "width", "sizing/image/sm");
      await BindToken(avatar, "height", "sizing/image/sm");
      avatar.cornerRadius = 8;
      await ApplyFill(avatar, "color/neutral/200", { r: 0.9, g: 0.9, b: 0.9 });
      header.appendChild(avatar);
      avatar.layoutSizingHorizontal = "FIXED";
      avatar.layoutSizingVertical = "FIXED";
      const info = figma.createFrame();
      info.name = "info";
      info.layoutMode = "VERTICAL";
      info.primaryAxisSizingMode = "AUTO";
      info.counterAxisSizingMode = "AUTO";
      info.itemSpacing = 4;
      info.fills = [];
      header.appendChild(info);
      info.layoutSizingHorizontal = "FILL";
      const personName = figma.createText();
      personName.name = "name";
      personName.fontName = { family: "Inter", style: "Bold" };
      personName.characters = "Person Name";
      await ApplyTextStyle(personName, "B1 Regular");
      await ApplyFill(personName, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      info.appendChild(personName);
      const personRole = figma.createText();
      personRole.name = "role";
      personRole.fontName = { family: "Inter", style: "Italic" };
      personRole.characters = "Co-founder at Company";
      await ApplyTextStyle(personRole, "B3 Regular");
      await ApplyFill(personRole, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      info.appendChild(personRole);
      const quote = figma.createText();
      quote.name = "quote";
      quote.fontName = { family: "Inter", style: "Regular" };
      quote.characters = quotes[i];
      await ApplyTextStyle(quote, "B1 Regular");
      quote.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(quote, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      container.appendChild(quote);
      quote.layoutSizingHorizontal = "FILL";
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
