/**
 * @file call-to-action-04.ts
 * @description Schwarzgewalt CTA-04 — centered heading + lead + button + company logos row
 * @category Call To Action
 * @author Amelia
 * @created 2026-05-03
 */
export function buildCallToAction04(rootFrameId: string): string {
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
    section.name = "call-to-action-04";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Call to Action";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "description";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(lead, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    lead.textAlignHorizontal = "CENTER";
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    section.appendChild(btn);
    btn.layoutSizingVertical = "HUG";
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Download";
    btn.appendChild(btnLabel);
    const trustLabel = figma.createText();
    trustLabel.name = "trust-label";
    trustLabel.fontName = { family: "Inter", style: "Bold" };
    trustLabel.characters = "Fortune 100 companies are using our products";
    await ApplyTextStyle(trustLabel, "B3 Regular");
    await ApplyFill(trustLabel, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    trustLabel.textAlignHorizontal = "CENTER";
    section.appendChild(trustLabel);
    const logosRow = figma.createFrame();
    logosRow.name = "logos";
    logosRow.layoutMode = "HORIZONTAL";
    logosRow.primaryAxisSizingMode = "AUTO";
    logosRow.counterAxisSizingMode = "AUTO";
    logosRow.primaryAxisAlignItems = "CENTER";
    logosRow.counterAxisAlignItems = "CENTER";
    logosRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(logosRow, "itemSpacing", "spacing/space/4");
    logosRow.fills = [];
    section.appendChild(logosRow);
    logosRow.layoutSizingVertical = "HUG";
    for (let i = 1; i <= 6; i++) {
      const logo = figma.createRectangle();
      logo.name = "logo-" + i;
      logo.resize(80, 30);
      logo.cornerRadius = 4;
      await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
      logosRow.appendChild(logo);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
