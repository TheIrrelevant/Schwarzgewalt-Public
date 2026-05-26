/**
 * @file call-to-action-05.ts
 * @description Schwarzgewalt CTA-05 — centered heading + secondary button (minimal)
 * @category Call To Action
 * @author Amelia
 * @created 2026-05-03
 */
export function buildCallToAction05(rootFrameId: string): string {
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
    section.name = "call-to-action-05";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/5", 40);
    await BindToken(section, "itemSpacing", "spacing/space/5");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Far far away, behind the word mountains, far from";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.lineHeight = { value: 46, unit: "PIXELS" };
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
    section.appendChild(btn);
    btn.layoutSizingVertical = "HUG";
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Download";
    btn.appendChild(btnLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
