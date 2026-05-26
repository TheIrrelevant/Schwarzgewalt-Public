/**
 * @file contents-26.ts
 * @description Schwarzgewalt Contents-26 — left half image + right centered h1+lead+link
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents26(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    const section = figma.createFrame();
    section.name = "contents-26";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.counterAxisAlignItems = "CENTER";
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const image = figma.createRectangle();
    image.name = "image";
    image.resize(720, 480);
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(image);
    const textCol = figma.createFrame();
    textCol.name = "text-content";
    textCol.layoutMode = "VERTICAL";
    textCol.primaryAxisSizingMode = "AUTO";
    textCol.counterAxisSizingMode = "FIXED";
    textCol.primaryAxisAlignItems = "CENTER";
    textCol.counterAxisAlignItems = "CENTER";
    textCol.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(textCol, "paddingTop", "spacing/space/10");
    textCol.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(textCol, "paddingBottom", "spacing/space/10");
    textCol.paddingLeft = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(textCol, "paddingLeft", "spacing/space/6");
    textCol.paddingRight = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(textCol, "paddingRight", "spacing/space/6");
    textCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(textCol, "itemSpacing", "spacing/space/2");
    textCol.fills = [];
    section.appendChild(textCol);
    textCol.layoutSizingHorizontal = "FILL";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    textCol.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.textAlignHorizontal = "CENTER";
    lead.characters = "When she reached the first hills of the Italic Mountains, she had a last view back on the skyline of her hometown Bookmarksgrove";
    textCol.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const link = figma.createFrame();
    link.name = "Link/Appearance=default, State=default";
    const linkLabel = figma.createText();
    linkLabel.name = "label";
    linkLabel.characters = "Learn More →";
    link.appendChild(linkLabel);
    textCol.appendChild(link);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
