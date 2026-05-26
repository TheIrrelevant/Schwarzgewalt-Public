/**
 * @file forms-02.ts
 * @description Schwarzgewalt Forms-02 — left heading + description, right inline email + submit
 * @category Forms
 * @author Amelia
 * @created 2026-05-04
 */
export function buildForms02(rootFrameId: string): string {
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
    section.name = "forms-02";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    // Left — text
    const leftCol = figma.createFrame();
    leftCol.name = "info";
    leftCol.layoutMode = "VERTICAL";
    leftCol.primaryAxisSizingMode = "AUTO";
    leftCol.counterAxisSizingMode = "AUTO";
    leftCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(leftCol, "itemSpacing", "spacing/space/2");
    leftCol.fills = [];
    section.appendChild(leftCol);
    leftCol.layoutSizingHorizontal = "FILL";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Join us!";
    await ApplyTextStyle(heading, "H4 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    leftCol.appendChild(heading);
    const desc = figma.createText();
    desc.name = "description";
    desc.fontName = { family: "Inter", style: "Regular" };
    desc.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.";
    await ApplyTextStyle(desc, "B1 Regular");
    desc.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(desc, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    leftCol.appendChild(desc);
    desc.layoutSizingHorizontal = "FILL";
    // Right — inline input + button
    const inputRow = figma.createFrame();
    inputRow.name = "input-row";
    inputRow.layoutMode = "HORIZONTAL";
    inputRow.primaryAxisSizingMode = "AUTO";
    inputRow.counterAxisSizingMode = "AUTO";
    inputRow.itemSpacing = ResolveTokenValue("spacing/space/none", 0);
    await BindToken(inputRow, "itemSpacing", "spacing/space/none");
    inputRow.fills = [];
    section.appendChild(inputRow);
    inputRow.layoutSizingHorizontal = "FILL";
    const input = figma.createFrame();
    input.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    inputRow.appendChild(input);
    input.layoutSizingHorizontal = "FILL";
    const placeholder = figma.createText();
    placeholder.name = "placeholder";
    placeholder.characters = "Enter your email address";
    input.appendChild(placeholder);
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    inputRow.appendChild(btn);
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
