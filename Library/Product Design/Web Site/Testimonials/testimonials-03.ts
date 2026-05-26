/**
 * @file testimonials-03.ts
 * @description Schwarzgewalt Testimonials-03 — heading + 2 rows of logo placeholders (6 top + 5 bottom)
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials03(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    const section = figma.createFrame();
    section.name = "testimonials-03";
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
    await ApplyTextStyle(heading, "H5 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    async function createLogoRow(name, count, startIndex) {
      const row = figma.createFrame();
      row.name = name;
      row.layoutMode = "HORIZONTAL";
      row.primaryAxisSizingMode = "AUTO";
      row.counterAxisSizingMode = "AUTO";
      row.primaryAxisAlignItems = "CENTER";
      row.counterAxisAlignItems = "CENTER";
      row.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(row, "itemSpacing", "spacing/space/4");
      row.fills = [];
      section.appendChild(row);
      for (let i = 0; i < count; i++) {
        const logo = figma.createRectangle();
        logo.name = "logo-" + (startIndex + i);
        logo.resize(100, 30);
        logo.cornerRadius = 4;
        await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
        row.appendChild(logo);
      }
    }
    await createLogoRow("row-1", 6, 1);
    await createLogoRow("row-2", 5, 7);
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
