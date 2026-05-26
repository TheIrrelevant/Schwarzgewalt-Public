/**
 * @file contents-33.ts
 * @description Schwarzgewalt Contents-33 — left-aligned card with h2+lead+link on bg
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents33(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    const section = figma.createFrame();
    section.name = "contents-33";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "MIN";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    await ApplyFill(section, "color/neutral/50", { r: 0.95, g: 0.95, b: 0.95 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const card = figma.createFrame();
    card.name = "Card";
    section.appendChild(card);
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Design Blocks";
    await ApplyTextStyle(heading, "H4 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    card.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics";
    card.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const link = figma.createFrame();
    link.name = "Link/Appearance=default, State=default";
    const linkLabel = figma.createText();
    linkLabel.name = "label";
    linkLabel.characters = "Read More";
    link.appendChild(linkLabel);
    card.appendChild(link);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
