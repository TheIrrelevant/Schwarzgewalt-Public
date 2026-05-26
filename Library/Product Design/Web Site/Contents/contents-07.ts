/**
 * @file contents-07.ts
 * @description Schwarzgewalt Contents-07 — centered h1 + two-column lead text
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents07(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-07";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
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
    const row = figma.createFrame();
    row.name = "columns";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(row, "itemSpacing", "spacing/space/6");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = "FILL";
    const col1 = figma.createText();
    col1.name = "lead-1";
    col1.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(col1, "B1 Regular");
    await ApplyFill(col1, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    col1.textAlignHorizontal = "LEFT";
    col1.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean. A small river named Duden flows by their place far far away.";
    row.appendChild(col1);
    col1.layoutSizingHorizontal = "FILL";
    const col2 = figma.createText();
    col2.name = "lead-2";
    col2.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(col2, "B1 Regular");
    await ApplyFill(col2, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    col2.textAlignHorizontal = "LEFT";
    col2.characters = "Separated they live in Bookmarksgrove right at the coast of the Semantics, far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast.";
    row.appendChild(col2);
    col2.layoutSizingHorizontal = "FILL";root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
