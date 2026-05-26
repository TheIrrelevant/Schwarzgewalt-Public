/**
 * @file contents-01.ts
 * @description Schwarzgewalt Contents-01 — centered heading section
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents01(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-01";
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
    const heading = figma.createText();
    heading.name = "heading";
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
