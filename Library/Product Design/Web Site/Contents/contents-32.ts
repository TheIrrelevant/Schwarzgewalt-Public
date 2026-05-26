/**
 * @file contents-32.ts
 * @description Schwarzgewalt Contents-32 — centered h1+subtitle + two image+lead columns
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents32(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    const section = figma.createFrame();
    section.name = "contents-32";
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
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Italic" });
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
    subtitle.fontName = { family: "Inter", style: "Italic" };
    subtitle.characters = "Right at the coast of the Semantics, a large language ocean.";
    await ApplyTextStyle(subtitle, "H4 Headline");
    await ApplyFill(subtitle, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    subtitle.textAlignHorizontal = "CENTER";
    section.appendChild(subtitle);
    subtitle.layoutSizingHorizontal = "FILL";
    const row = figma.createFrame();
    row.name = "columns";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.counterAxisAlignItems = "MIN";
    row.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(row, "itemSpacing", "spacing/space/6");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = "FILL";
    const colData = [
      "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.",
      "Right at the coast of the Semantics, a large language ocean. A small river named Duden."
    ];
    let colIdx = 1;
    for (const text of colData) {
      const col = figma.createFrame();
      col.name = \`col-\${colIdx}\`;
      col.layoutMode = "VERTICAL";
      col.primaryAxisSizingMode = "AUTO";
      col.counterAxisSizingMode = "FIXED";
      col.primaryAxisAlignItems = "CENTER";
      col.counterAxisAlignItems = "CENTER";
      col.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(col, "itemSpacing", "spacing/space/2");
      col.fills = [];
      row.appendChild(col);
      col.layoutSizingHorizontal = "FILL";
      const img = figma.createRectangle();
      img.name = \`image-\${colIdx}\`;
      img.resize(400, 300);
      img.cornerRadius = 8;
      await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      col.appendChild(img);
      const lead = figma.createText();
      lead.name = "lead";
      lead.fontName = { family: "Inter", style: "Regular" };
      await ApplyTextStyle(lead, "B1 Regular");
      await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
      lead.textAlignHorizontal = "CENTER";
      lead.characters = text;
      col.appendChild(lead);
      lead.layoutSizingHorizontal = "FILL";
      colIdx++;
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
