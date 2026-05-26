/**
 * @file teams-04.ts
 * @description Schwarzgewalt Teams-04 — centered heading, 4 team members with rounded image + name + position + description
 * @category Teams
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTeams04(rootFrameId: string): string {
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
    section.name = "teams-04";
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
    const row = figma.createFrame();
    row.name = "members";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.primaryAxisAlignItems = "CENTER";
    row.counterAxisAlignItems = "MIN";
    row.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(row, "itemSpacing", "spacing/space/4");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = "FILL";
    const members = [
      { name: "John Smith", role: "Position", desc: "A wonderful serenity has taken possession of my entire soul." },
      { name: "John Smith", role: "Position", desc: "Pityful a rethoric question ran over her cheek." },
      { name: "John Smith", role: "Position", desc: "And if she hasn't been rewritten, then they are still using her." },
      { name: "John Smith", role: "Position", desc: "Wild Question Marks, but the Little Blind Text didn't listen." }
    ];
    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      const col = figma.createFrame();
      col.name = "member-" + (i + 1);
      col.layoutMode = "VERTICAL";
      col.primaryAxisSizingMode = "AUTO";
      col.counterAxisSizingMode = "AUTO";
      col.primaryAxisAlignItems = "CENTER";
      col.counterAxisAlignItems = "CENTER";
      col.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(col, "itemSpacing", "spacing/space/2");
      col.fills = [];
      row.appendChild(col);
      col.layoutSizingHorizontal = "FILL";
      const avatar = figma.createRectangle();
      avatar.name = "image";
      avatar.resize(240, 240);
      avatar.cornerRadius = 8;
      await ApplyFill(avatar, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      col.appendChild(avatar);
      avatar.layoutSizingHorizontal = "FILL";
      const nameText = figma.createText();
      nameText.name = "name";
      nameText.fontName = { family: "Inter", style: "Bold" };
      nameText.characters = m.name;
      await ApplyTextStyle(nameText, "H5 Headline");
      nameText.textAlignHorizontal = "CENTER";
      await ApplyFill(nameText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      col.appendChild(nameText);
      const roleText = figma.createText();
      roleText.name = "role";
      roleText.fontName = { family: "Inter", style: "Regular" };
      roleText.characters = m.role;
      await ApplyTextStyle(roleText, "B2 Regular");
      roleText.textAlignHorizontal = "CENTER";
      await ApplyFill(roleText, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      col.appendChild(roleText);
      const descText = figma.createText();
      descText.name = "description";
      descText.fontName = { family: "Inter", style: "Regular" };
      descText.characters = m.desc;
      await ApplyTextStyle(descText, "B2 Regular");
      descText.textAlignHorizontal = "CENTER";
      descText.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(descText, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      col.appendChild(descText);
      descText.layoutSizingHorizontal = "FILL";
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
