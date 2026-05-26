/**
 * @file forms-09.ts
 * @description Schwarzgewalt Forms-09 — gray bg, icon, heading, subtitle, inline email + submit, disclaimer
 * @category Forms
 * @author Amelia
 * @created 2026-05-04
 */
export function buildForms09(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Italic" });
    const section = figma.createFrame();
    section.name = "forms-09";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO"; section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER"; section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10"); section.paddingBottom = ResolveTokenValue("spacing/space/10", 80); await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 300; section.paddingRight = 300;
    section.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "itemSpacing", "spacing/space/3");
    await ApplyFill(section, "color/neutral/100", { r: 0.94, g: 0.94, b: 0.94 });
    section.y = maxY + 100;
    const icon = await CreateIconInstance("mail");
    icon.name = "Icon/mail";
    icon.resize(40, 40);
    section.appendChild(icon);
    const heading = figma.createText(); heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" }; heading.characters = "Never miss an update";
    await ApplyTextStyle(heading, "H2 Headline"); heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const subtitle = figma.createText(); subtitle.name = "subtitle";
    subtitle.fontName = { family: "Inter", style: "Regular" };
    subtitle.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.";
    await ApplyTextStyle(subtitle, "B1 Regular"); subtitle.lineHeight = { value: 28, unit: "PIXELS" };
    subtitle.textAlignHorizontal = "CENTER";
    await ApplyFill(subtitle, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    section.appendChild(subtitle); subtitle.layoutSizingHorizontal = "FILL";
    const inputRow = figma.createFrame(); inputRow.name = "input-row";
    inputRow.layoutMode = "HORIZONTAL"; inputRow.primaryAxisSizingMode = "AUTO";
    inputRow.counterAxisSizingMode = "AUTO"; inputRow.itemSpacing = ResolveTokenValue("spacing/space/none", 0); await BindToken(inputRow, "itemSpacing", "spacing/space/none"); inputRow.fills = [];
    section.appendChild(inputRow); inputRow.layoutSizingHorizontal = "FILL";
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
    disclaimer.fontName = { family: "Inter", style: "Italic" };
    disclaimer.characters = "*Your email address is safe with us. We never share your email address.";
    await ApplyTextStyle(disclaimer, "B2 Regular"); disclaimer.textAlignHorizontal = "CENTER";
    await ApplyFill(disclaimer, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    section.appendChild(disclaimer);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
