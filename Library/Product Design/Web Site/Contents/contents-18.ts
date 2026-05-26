/**
 * @file contents-18.ts
 * @description Schwarzgewalt Contents-18 — left h1+lead+browser icons + right image
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents18(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-18";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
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
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.";
    textCol.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const browserLabel = figma.createText();
    browserLabel.name = "browser-label";
    browserLabel.fontName = { family: "Inter", style: "Bold" };
    browserLabel.characters = "Works in every browser:";
    await ApplyTextStyle(browserLabel, "B2 Regular");
    await ApplyFill(browserLabel, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    textCol.appendChild(browserLabel);
    browserLabel.layoutSizingHorizontal = "FILL";
    const iconsRow = figma.createFrame();
    iconsRow.name = "icons";
    iconsRow.layoutMode = "HORIZONTAL";
    iconsRow.primaryAxisSizingMode = "AUTO";
    iconsRow.counterAxisSizingMode = "AUTO";
    iconsRow.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(iconsRow, "itemSpacing", "spacing/space/3");
    iconsRow.fills = [];
    textCol.appendChild(iconsRow);
    for (let i = 0; i < 4; i++) {
      const icon = await CreateIconInstance("sparkles");
      icon.name = "Icon/sparkles";
      icon.resize(48, 48);
      iconsRow.appendChild(icon);
    }
    const image = figma.createRectangle();
    image.name = "image";
    image.resize(480, 360);
    image.cornerRadius = 8;
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(image);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
