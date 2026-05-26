/**
 * @file contents-30.ts
 * @description Schwarzgewalt Contents-30 — two left images + right two paragraphs with link
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents30(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    const section = figma.createFrame();
    section.name = "contents-30";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.counterAxisAlignItems = "CENTER";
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
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const img1 = figma.createRectangle();
    img1.name = "image-1";
    img1.resize(240, 300);
    img1.cornerRadius = 8;
    await ApplyFill(img1, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(img1);
    const img2 = figma.createRectangle();
    img2.name = "image-2";
    img2.resize(240, 300);
    img2.cornerRadius = 8;
    await ApplyFill(img2, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(img2);
    const textCol = figma.createFrame();
    textCol.name = "text-content";
    textCol.layoutMode = "VERTICAL";
    textCol.primaryAxisSizingMode = "AUTO";
    textCol.counterAxisSizingMode = "FIXED";
    textCol.counterAxisAlignItems = "MIN";
    textCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(textCol, "itemSpacing", "spacing/space/2");
    textCol.fills = [];
    section.appendChild(textCol);
    textCol.layoutSizingHorizontal = "FILL";
    const body1 = figma.createText();
    body1.name = "body-1";
    body1.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(body1, "B1 Regular");
    await ApplyFill(body1, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    body1.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove.";
    textCol.appendChild(body1);
    body1.layoutSizingHorizontal = "FILL";
    const body2 = figma.createText();
    body2.name = "body-2";
    body2.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(body2, "B1 Regular");
    await ApplyFill(body2, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    const fullText = "Right at the coast of the Semantics, a large language ocean. A small river named Duden. [Read More]";
    body2.characters = fullText;
    const linkStart = fullText.indexOf("[Read More]");
    const linkEnd = linkStart + "[Read More]".length;
    body2.setRangeFills(linkStart, linkEnd, [{ type: "SOLID", color: { r: 0.1, g: 0.4, b: 0.9 } }]);
    textCol.appendChild(body2);
    body2.layoutSizingHorizontal = "FILL";root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
