/**
 * @file contents-29.ts
 * @description Schwarzgewalt Contents-29 — large image + small image stack + right icon+h1+lead
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents29(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    const section = figma.createFrame();
    section.name = "contents-29";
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
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const imgLarge = figma.createRectangle();
    imgLarge.name = "image-1";
    imgLarge.resize(320, 280);
    imgLarge.cornerRadius = 8;
    await ApplyFill(imgLarge, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(imgLarge);
    const imgStack = figma.createFrame();
    imgStack.name = "image-stack";
    imgStack.layoutMode = "VERTICAL";
    imgStack.primaryAxisSizingMode = "AUTO";
    imgStack.counterAxisSizingMode = "AUTO";
    imgStack.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(imgStack, "itemSpacing", "spacing/space/2");
    imgStack.fills = [];
    section.appendChild(imgStack);
    const imgSmall1 = figma.createRectangle();
    imgSmall1.name = "image-2";
    imgSmall1.resize(160, 130);
    imgSmall1.cornerRadius = 8;
    await ApplyFill(imgSmall1, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    imgStack.appendChild(imgSmall1);
    const imgSmall2 = figma.createRectangle();
    imgSmall2.name = "image-3";
    imgSmall2.resize(160, 130);
    imgSmall2.cornerRadius = 8;
    await ApplyFill(imgSmall2, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    imgStack.appendChild(imgSmall2);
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
    const icon = await CreateIconInstance("sparkles");
    icon.name = "Icon/sparkles";
    icon.resize(48, 48);
    textCol.appendChild(icon);
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    textCol.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.";
    textCol.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
