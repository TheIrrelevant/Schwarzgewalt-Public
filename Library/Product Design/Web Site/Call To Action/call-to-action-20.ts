/**
 * @file call-to-action-20.ts
 * @description Schwarzgewalt CTA-20 — heading + lead + button inline top, image below centered
 * @category Call To Action
 * @author Amelia
 * @created 2026-05-03
 */
export function buildCallToAction20(rootFrameId: string): string {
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
    section.name = "call-to-action-20";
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
    const topRow = figma.createFrame();
    topRow.name = "top-row";
    topRow.layoutMode = "HORIZONTAL";
    topRow.primaryAxisSizingMode = "FIXED";
    topRow.counterAxisSizingMode = "AUTO";
    topRow.primaryAxisAlignItems = "SPACE_BETWEEN";
    topRow.counterAxisAlignItems = "CENTER";
    topRow.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(topRow, "itemSpacing", "spacing/space/6");
    topRow.fills = [];
    section.appendChild(topRow);
    topRow.layoutSizingHorizontal = "FILL";
    topRow.layoutSizingVertical = "HUG";
    const textContent = figma.createFrame();
    textContent.name = "text-content";
    textContent.layoutMode = "VERTICAL";
    textContent.primaryAxisSizingMode = "AUTO";
    textContent.counterAxisSizingMode = "AUTO";
    textContent.primaryAxisAlignItems = "MIN";
    textContent.counterAxisAlignItems = "MIN";
    textContent.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(textContent, "itemSpacing", "spacing/space/2");
    textContent.fills = [];
    topRow.appendChild(textContent);
    textContent.layoutSizingHorizontal = "FILL";
    textContent.layoutSizingVertical = "HUG";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    textContent.appendChild(heading);
    const lead = figma.createText();
    lead.name = "description";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove.";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(lead, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    textContent.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    topRow.appendChild(btn);
    btn.layoutSizingVertical = "HUG";
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Call to Action";
    btn.appendChild(btnLabel);
    const image = figma.createRectangle();
    image.name = "image";
    image.resize(500, 350);
    image.cornerRadius = 8;
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(image);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
