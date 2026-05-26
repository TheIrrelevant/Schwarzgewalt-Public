/**
 * @file call-to-action-13.ts
 * @description Schwarzgewalt CTA-13 — dark bg, centered icon + heading + lead + dark button
 * @category Call To Action
 * @author Amelia
 * @created 2026-05-03
 */
export function buildCallToAction13(rootFrameId: string): string {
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
    section.name = "call-to-action-13";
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
    section.paddingLeft = 250;
    section.paddingRight = 250;
    section.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "itemSpacing", "spacing/space/3");
    await ApplyFill(section, "color/utility/foreground", { r: 0.13, g: 0.13, b: 0.13 });
    section.y = maxY + 100;
    const icon = await CreateIconInstance("arrow-right");
    icon.name = "Icon/arrow-right";
    icon.resize(48, 48);
    section.appendChild(icon);
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    heading.textAlignHorizontal = "CENTER";
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "description";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(lead, "color/neutral/300", { r: 0.7, g: 0.7, b: 0.7 });
    lead.textAlignHorizontal = "CENTER";
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
    section.appendChild(btn);
    btn.layoutSizingVertical = "HUG";
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Call to Action";
    btn.appendChild(btnLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
