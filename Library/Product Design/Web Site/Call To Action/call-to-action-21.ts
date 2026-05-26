/**
 * @file call-to-action-21.ts
 * @description Schwarzgewalt CTA-21 — dark bg, left-aligned heading + lead + two buttons
 * @category Call To Action
 * @author Amelia
 * @created 2026-05-03
 */
export function buildCallToAction21(rootFrameId: string): string {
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
    section.name = "call-to-action-21";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "MIN";
    section.counterAxisAlignItems = "MIN";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 400;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/foreground", { r: 0.13, g: 0.13, b: 0.13 });
    section.y = maxY + 100;
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks is build on Boostrap Framework";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.lineHeight = { value: 46, unit: "PIXELS" };
    await ApplyFill(heading, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "description";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there.";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(lead, "color/neutral/300", { r: 0.7, g: 0.7, b: 0.7 });
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const btnRow = figma.createFrame();
    btnRow.name = "buttons";
    btnRow.layoutMode = "HORIZONTAL";
    btnRow.primaryAxisSizingMode = "AUTO";
    btnRow.counterAxisSizingMode = "AUTO";
    btnRow.primaryAxisAlignItems = "MIN";
    btnRow.counterAxisAlignItems = "CENTER";
    btnRow.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(btnRow, "itemSpacing", "spacing/space/3");
    btnRow.fills = [];
    section.appendChild(btnRow);
    btnRow.layoutSizingVertical = "HUG";
    const btnLight = figma.createFrame();
    btnLight.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
    btnRow.appendChild(btnLight);
    btnLight.layoutSizingVertical = "HUG";
    const btnLightLabel = figma.createText();
    btnLightLabel.name = "label";
    btnLightLabel.characters = "Call to Action";
    btnLight.appendChild(btnLightLabel);
    const btnDark = figma.createFrame();
    btnDark.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
    btnRow.appendChild(btnDark);
    btnDark.layoutSizingVertical = "HUG";
    const btnDarkLabel = figma.createText();
    btnDarkLabel.name = "label";
    btnDarkLabel.characters = "Button";
    btnDark.appendChild(btnDarkLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
