/**
 * @file contents-08.ts
 * @description Schwarzgewalt Contents-08 — centered h1 + subtitle + two links + image
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents08(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-08";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(section, "itemSpacing", "spacing/space/2");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const subtitle = figma.createText();
    subtitle.name = "subtitle";
    subtitle.fontName = { family: "Inter", style: "Regular" };
    subtitle.characters = "Subtitle text about launch comes here.";
    await ApplyTextStyle(subtitle, "B1 Regular");
    await ApplyFill(subtitle, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    subtitle.textAlignHorizontal = "CENTER";
    section.appendChild(subtitle);
    subtitle.layoutSizingHorizontal = "FILL";
    const linksRow = figma.createFrame();
    linksRow.name = "links";
    linksRow.layoutMode = "HORIZONTAL";
    linksRow.primaryAxisSizingMode = "AUTO";
    linksRow.counterAxisSizingMode = "AUTO";
    linksRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(linksRow, "itemSpacing", "spacing/space/4");
    linksRow.fills = [];
    linksRow.primaryAxisAlignItems = "CENTER";
    section.appendChild(linksRow);
    const link1 = figma.createFrame();
    link1.name = "Link/Appearance=default, State=default";
    const link1Label = figma.createText();
    link1Label.name = "label";
    link1Label.fontName = { family: "Inter", style: "Regular" };
    link1Label.characters = "Learn More →";
    await ApplyTextStyle(link1Label, "B1 Regular");
    await ApplyFill(link1Label, "color/primary/500", { r: 0.1, g: 0.4, b: 0.9 });
    link1.appendChild(link1Label);
    linksRow.appendChild(link1);
    const link2 = figma.createFrame();
    link2.name = "Link/Appearance=default, State=default";
    const link2Label = figma.createText();
    link2Label.name = "label";
    link2Label.fontName = { family: "Inter", style: "Regular" };
    link2Label.characters = "Buy →";
    await ApplyTextStyle(link2Label, "B1 Regular");
    await ApplyFill(link2Label, "color/primary/500", { r: 0.1, g: 0.4, b: 0.9 });
    link2.appendChild(link2Label);
    linksRow.appendChild(link2);
    const image = figma.createRectangle();
    image.name = "image";
    image.resize(570, 400);
    image.cornerRadius = 8;
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(image);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
