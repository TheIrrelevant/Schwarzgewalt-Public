/**
 * @file call-to-action-12.ts
 * @description Schwarzgewalt CTA-12 — heading + subheading top, left text+button / right image split
 * @category Call To Action
 * @author Amelia
 * @created 2026-05-03
 */
export function buildCallToAction12(rootFrameId: string): string {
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
    section.name = "call-to-action-12";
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
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "itemSpacing", "spacing/space/6");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const subheading = figma.createText();
    subheading.name = "subheading";
    subheading.fontName = { family: "Inter", style: "Regular" };
    subheading.characters = "Far far away, behind the word mountains, far from.";
    await ApplyTextStyle(subheading, "H4 Headline");
    await ApplyFill(subheading, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    subheading.textAlignHorizontal = "CENTER";
    section.appendChild(subheading);
    subheading.layoutSizingHorizontal = "FILL";
    const row = figma.createFrame();
    row.name = "content";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.primaryAxisAlignItems = "CENTER";
    row.counterAxisAlignItems = "CENTER";
    row.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(row, "itemSpacing", "spacing/space/8");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = "FILL";
    row.layoutSizingVertical = "HUG";
    const left = figma.createFrame();
    left.name = "text-content";
    left.layoutMode = "VERTICAL";
    left.primaryAxisSizingMode = "AUTO";
    left.counterAxisSizingMode = "AUTO";
    left.primaryAxisAlignItems = "MIN";
    left.counterAxisAlignItems = "MIN";
    left.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(left, "itemSpacing", "spacing/space/2");
    left.fills = [];
    row.appendChild(left);
    left.layoutSizingHorizontal = "FILL";
    left.layoutSizingVertical = "HUG";
    const title = figma.createText();
    title.name = "title";
    title.fontName = { family: "Inter", style: "Bold" };
    title.characters = "Call to action";
    await ApplyTextStyle(title, "H4 Headline");
    await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    left.appendChild(title);
    const desc = figma.createText();
    desc.name = "description";
    desc.fontName = { family: "Inter", style: "Regular" };
    desc.characters = "Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life One day however a small line of blind text by the name of Lorem Ipsum decided to leave for the far World of Grammar.";
    await ApplyTextStyle(desc, "B1 Regular");
    desc.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(desc, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    left.appendChild(desc);
    desc.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    left.appendChild(btn);
    btn.layoutSizingVertical = "HUG";
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Take a Tour";
    btn.appendChild(btnLabel);
    const image = figma.createRectangle();
    image.name = "image";
    image.resize(300, 300);
    image.cornerRadius = 8;
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    row.appendChild(image);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
