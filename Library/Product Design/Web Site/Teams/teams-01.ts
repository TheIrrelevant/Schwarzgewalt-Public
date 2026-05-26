/**
 * @file teams-01.ts
 * @description Schwarzgewalt Teams-01 — centered heading + lead, 4 team member cards (image + name + role) in a row
 * @category Teams
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTeams01(rootFrameId: string): string {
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
    section.name = "teams-01";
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
    heading.characters = "Our Team";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "Far far away, behind the word mountains, far from the countries.";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.textAlignHorizontal = "CENTER";
    await ApplyFill(lead, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    section.appendChild(lead);
    const cardsRow = figma.createFrame();
    cardsRow.name = "cards";
    cardsRow.layoutMode = "HORIZONTAL";
    cardsRow.primaryAxisSizingMode = "AUTO";
    cardsRow.counterAxisSizingMode = "AUTO";
    cardsRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(cardsRow, "itemSpacing", "spacing/space/4");
    cardsRow.fills = [];
    section.appendChild(cardsRow);
    cardsRow.layoutSizingHorizontal = "FILL";
    const members = [
      { name: "Sara Doe", role: "Founder" },
      { name: "Sara Doe", role: "Founder" },
      { name: "Sara Doe", role: "Founder" },
      { name: "Sara Doe", role: "Founder" }
    ];
    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      const card = figma.createFrame();
      card.name = "Card";
      cardsRow.appendChild(card);
      card.layoutSizingHorizontal = "FILL";
      const image = figma.createRectangle();
      image.name = "image";
      image.resize(240, 240);
      image.cornerRadius = 0;
      await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      card.appendChild(image);
      image.layoutSizingHorizontal = "FILL";
      const content = figma.createFrame();
      content.name = "content";
      content.layoutMode = "VERTICAL";
      content.primaryAxisSizingMode = "AUTO";
      content.counterAxisSizingMode = "AUTO";
      content.paddingTop = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(content, "paddingTop", "spacing/space/2");
      content.paddingBottom = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(content, "paddingBottom", "spacing/space/2");
      content.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(content, "paddingLeft", "spacing/space/2");
      content.paddingRight = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(content, "paddingRight", "spacing/space/2");
      content.itemSpacing = 4;
      content.fills = [];
      card.appendChild(content);
      content.layoutSizingHorizontal = "FILL";
      const nameText = figma.createText();
      nameText.name = "name";
      nameText.fontName = { family: "Inter", style: "Bold" };
      nameText.characters = m.name;
      await ApplyTextStyle(nameText, "H5 Headline");
      await ApplyFill(nameText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      content.appendChild(nameText);
      const roleText = figma.createText();
      roleText.name = "role";
      roleText.fontName = { family: "Inter", style: "Regular" };
      roleText.characters = m.role;
      await ApplyTextStyle(roleText, "B2 Regular");
      await ApplyFill(roleText, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      content.appendChild(roleText);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
