/**
 * @file teams-05.ts
 * @description Schwarzgewalt Teams-05 — centered heading, 2 rows of 4 circular avatars each with name + quote
 * @category Teams
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTeams05(rootFrameId: string): string {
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
    section.name = "teams-05";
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
    heading.characters = "Meet Our Team";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    async function createMemberRow(name, count, startIndex) {
      const row = figma.createFrame();
      row.name = name;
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
      for (let i = 0; i < count; i++) {
        const col = figma.createFrame();
        col.name = "member-" + (startIndex + i);
        col.layoutMode = "VERTICAL";
        col.primaryAxisSizingMode = "AUTO";
        col.counterAxisSizingMode = "AUTO";
        col.primaryAxisAlignItems = "CENTER";
        col.counterAxisAlignItems = "CENTER";
        col.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(col, "itemSpacing", "spacing/space/2");
        col.fills = [];
        row.appendChild(col);
        col.layoutSizingHorizontal = "FILL";
        const avatar = figma.createEllipse();
        avatar.name = "Avatar/Shape=circle, Size=md, Status=online";
        col.appendChild(avatar);
        const nameText = figma.createText();
        nameText.name = "name";
        nameText.fontName = { family: "Inter", style: "Bold" };
        nameText.characters = "Sara Doe";
        await ApplyTextStyle(nameText, "H5 Headline");
        nameText.textAlignHorizontal = "CENTER";
        await ApplyFill(nameText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        col.appendChild(nameText);
        const quote = figma.createText();
        quote.name = "quote";
        quote.fontName = { family: "Inter", style: "Regular" };
        quote.characters = "\\u201CWild Question Marks, but the Little Blind\\u201D";
        await ApplyTextStyle(quote, "B2 Regular");
        quote.textAlignHorizontal = "CENTER";
        quote.textAutoResize = "WIDTH_AND_HEIGHT";
        await ApplyFill(quote, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
        col.appendChild(quote);
        quote.layoutSizingHorizontal = "FILL";
      }
    }
    await createMemberRow("row-1", 4, 1);
    await createMemberRow("row-2", 4, 5);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
