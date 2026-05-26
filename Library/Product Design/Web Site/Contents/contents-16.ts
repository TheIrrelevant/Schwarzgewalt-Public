/**
 * @file contents-16.ts
 * @description Schwarzgewalt Contents-16 — three centered icons + centered lead paragraph
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents16(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-16";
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
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const iconsRow = figma.createFrame();
    iconsRow.name = "icons";
    iconsRow.layoutMode = "HORIZONTAL";
    iconsRow.primaryAxisSizingMode = "AUTO";
    iconsRow.counterAxisSizingMode = "AUTO";
    iconsRow.primaryAxisAlignItems = "CENTER";
    iconsRow.counterAxisAlignItems = "CENTER";
    iconsRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(iconsRow, "itemSpacing", "spacing/space/4");
    iconsRow.fills = [];
    section.appendChild(iconsRow);
    for (let i = 0; i < 3; i++) {
      const icon = await CreateIconInstance("sparkles");
      icon.name = "Icon/sparkles";
      icon.resize(48, 48);
      iconsRow.appendChild(icon);
    }
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.textAlignHorizontal = "CENTER";
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.";
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
