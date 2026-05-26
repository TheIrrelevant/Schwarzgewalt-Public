/**
 * @file forms-11.ts
 * @description Schwarzgewalt Forms-11 — left image placeholder, right subscribe heading + inline email + disclaimer
 * @category Forms
 * @author Amelia
 * @created 2026-05-04
 */
export function buildForms11(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    const section = figma.createFrame();
    section.name = "forms-11";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "FIXED"; section.counterAxisSizingMode = "AUTO";
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisAlignItems = "CENTER"; section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10"); section.paddingBottom = ResolveTokenValue("spacing/space/10", 80); await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150; section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    // Left — image
    const image = figma.createRectangle(); image.name = "image";
    image.resize(400, 300); image.cornerRadius = 8;
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(image);
    image.layoutSizingHorizontal = "FILL";
    // Right — subscribe
    const rightCol = figma.createFrame(); rightCol.name = "content";
    rightCol.layoutMode = "VERTICAL"; rightCol.primaryAxisSizingMode = "AUTO";
    rightCol.counterAxisSizingMode = "AUTO"; rightCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16); await BindToken(rightCol, "itemSpacing", "spacing/space/2"); rightCol.fills = [];
    section.appendChild(rightCol); rightCol.layoutSizingHorizontal = "FILL";
    const heading = figma.createText(); heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" }; heading.characters = "Subscribe";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    rightCol.appendChild(heading);
    const subtitle = figma.createText(); subtitle.name = "subtitle";
    subtitle.fontName = { family: "Inter", style: "Regular" };
    subtitle.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.";
    await ApplyTextStyle(subtitle, "B1 Regular"); subtitle.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(subtitle, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    rightCol.appendChild(subtitle); subtitle.layoutSizingHorizontal = "FILL";
    const inputRow = figma.createFrame(); inputRow.name = "input-row";
    inputRow.layoutMode = "HORIZONTAL"; inputRow.primaryAxisSizingMode = "AUTO";
    inputRow.counterAxisSizingMode = "AUTO"; inputRow.itemSpacing = ResolveTokenValue("spacing/space/none", 0); await BindToken(inputRow, "itemSpacing", "spacing/space/none"); inputRow.fills = [];
    rightCol.appendChild(inputRow); inputRow.layoutSizingHorizontal = "FILL";
    const input = figma.createFrame(); input.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    inputRow.appendChild(input); input.layoutSizingHorizontal = "FILL";
    const placeholder = figma.createText(); placeholder.name = "placeholder";
 placeholder.characters = "Enter your email address";
    input.appendChild(placeholder);
    const btn = figma.createFrame(); btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    inputRow.appendChild(btn);
    const btnLabel = figma.createText(); btnLabel.name = "label";
 btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);
    const disclaimer = figma.createText(); disclaimer.name = "disclaimer";
    disclaimer.fontName = { family: "Inter", style: "Regular" };
    disclaimer.characters = "* Leave your email address to be notified first.";
    await ApplyTextStyle(disclaimer, "B1 Regular");
    await ApplyFill(disclaimer, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    rightCol.appendChild(disclaimer);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
