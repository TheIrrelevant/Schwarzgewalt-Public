/**
 * @file teams-07.ts
 * @description Schwarzgewalt Teams-07 — centered heading, 3x3 grid of horizontal member rows (avatar-img + name + position)
 * @category Teams
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTeams07(rootFrameId: string): string {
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
    section.name = "teams-07";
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
    heading.characters = "Team";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    let memberIndex = 1;
    for (let r = 0; r < 3; r++) {
      const row = figma.createFrame();
      row.name = "row-" + (r + 1);
      row.layoutMode = "HORIZONTAL";
      row.primaryAxisSizingMode = "AUTO";
      row.counterAxisSizingMode = "AUTO";
      row.primaryAxisAlignItems = "CENTER";
      row.counterAxisAlignItems = "CENTER";
      row.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
      await BindToken(row, "itemSpacing", "spacing/space/6");
      row.fills = [];
      section.appendChild(row);
      row.layoutSizingHorizontal = "FILL";
      for (let c = 0; c < 3; c++) {
        const member = figma.createFrame();
        member.name = "member-" + memberIndex;
        member.layoutMode = "HORIZONTAL";
        member.primaryAxisSizingMode = "AUTO";
        member.counterAxisSizingMode = "AUTO";
        member.primaryAxisAlignItems = "MIN";
        member.counterAxisAlignItems = "CENTER";
        member.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
        await BindToken(member, "itemSpacing", "spacing/space/2");
        member.fills = [];
        row.appendChild(member);
        member.layoutSizingHorizontal = "FILL";
        const avatar = figma.createEllipse();
        avatar.name = "Avatar/Shape=circle, Size=md, Status=online";
        member.appendChild(avatar);
        const info = figma.createFrame();
        info.name = "info";
        info.layoutMode = "VERTICAL";
        info.primaryAxisSizingMode = "AUTO";
        info.counterAxisSizingMode = "AUTO";
        info.itemSpacing = 4;
        info.fills = [];
        member.appendChild(info);
        info.layoutSizingHorizontal = "FILL";
        const nameText = figma.createText();
        nameText.name = "name";
        nameText.fontName = { family: "Inter", style: "Bold" };
        nameText.characters = "Employee Name";
        await ApplyTextStyle(nameText, "H5 Headline");
        await ApplyFill(nameText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        info.appendChild(nameText);
        const roleText = figma.createText();
        roleText.name = "role";
        roleText.fontName = { family: "Inter", style: "Regular" };
        roleText.characters = "Position";
        await ApplyTextStyle(roleText, "B2 Regular");
        await ApplyFill(roleText, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
        info.appendChild(roleText);
        memberIndex++;
      }
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
