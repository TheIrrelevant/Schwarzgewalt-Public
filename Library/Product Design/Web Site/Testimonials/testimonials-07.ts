/**
 * @file testimonials-07.ts
 * @description Schwarzgewalt Testimonials-07 — dark background, single row of 6 logo placeholders
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials07(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "testimonials-07";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "paddingTop", "spacing/space/6");
    section.paddingBottom = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "paddingBottom", "spacing/space/6");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/foreground", { r: 0.13, g: 0.13, b: 0.13 });
    section.y = maxY + 100;
    for (let i = 1; i <= 6; i++) {
      const logo = figma.createRectangle();
      logo.name = "logo-" + i;
      logo.resize(100, 40);
      logo.cornerRadius = 4;
      await ApplyFill(logo, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
      section.appendChild(logo);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
