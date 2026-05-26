/**
 * @file testimonials-06.ts
 * @description Schwarzgewalt Testimonials-06 — heading + lead + single row of 6 logo placeholders
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials06(rootFrameId: string): string {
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
    section.name = "testimonials-06";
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
    heading.characters = "You are in good company";
    await ApplyTextStyle(heading, "H4 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.textAlignHorizontal = "CENTER";
    lead.textAutoResize = "WIDTH_AND_HEIGHT";
    await ApplyFill(lead, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const row = figma.createFrame();
    row.name = "logos";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.primaryAxisAlignItems = "CENTER";
    row.counterAxisAlignItems = "CENTER";
    row.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(row, "itemSpacing", "spacing/space/4");
    row.fills = [];
    section.appendChild(row);
    for (let i = 1; i <= 6; i++) {
      const logo = figma.createRectangle();
      logo.name = "logo-" + i;
      logo.resize(100, 30);
      logo.cornerRadius = 4;
      await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
      row.appendChild(logo);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
