/**
 * @file contents-03.ts
 * @description Schwarzgewalt Contents-03 — centered heading + lead paragraph with link
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents03(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-03";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "itemSpacing", "spacing/space/3");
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
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.textAlignHorizontal = "CENTER";
    const fullText = "Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life One day however a small line of blind text by the name of Lorem Ipsum decided to leave for the far World of Grammar.";
    lead.characters = fullText;
    const linkStart = fullText.indexOf("World of Grammar");
    const linkEnd = linkStart + "World of Grammar".length;
    lead.setRangeFills(linkStart, linkEnd, [{ type: "SOLID", color: { r: 0.1, g: 0.4, b: 0.9 } }]);
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
