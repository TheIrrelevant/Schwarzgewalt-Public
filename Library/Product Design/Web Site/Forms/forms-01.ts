/**
 * @file forms-01.ts
 * @description Schwarzgewalt Forms-01 — centered subscribe heading, inline email + submit button, social links
 * @category Forms
 * @author Amelia
 * @created 2026-05-04
 */
export function buildForms01(rootFrameId: string): string {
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
    section.name = "forms-01";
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
    section.paddingLeft = 300;
    section.paddingRight = 300;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Subscribe";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    // Inline input + button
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
    btn.appendChild(btnLabel);
    // Social links row
    const linksRow = figma.createFrame();
    linksRow.name = "links";
    linksRow.layoutMode = "HORIZONTAL";
    linksRow.primaryAxisSizingMode = "AUTO";
    linksRow.counterAxisSizingMode = "AUTO";
    linksRow.primaryAxisAlignItems = "CENTER";
    linksRow.itemSpacing = 4;
    linksRow.fills = [];
    section.appendChild(linksRow);
    const t1 = figma.createText();
    t1.name = "text";
    t1.fontName = { family: "Inter", style: "Regular" };
    t1.characters = "Find us on";
    await ApplyTextStyle(t1, "B1 Regular");
    await ApplyFill(t1, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    linksRow.appendChild(t1);
    const fbLink = figma.createFrame();
    fbLink.name = "Link/Appearance=default, State=default";
    linksRow.appendChild(fbLink);
    const fbLabel = figma.createText();
    fbLabel.name = "label";
    fbLabel.characters = "Facebook";
    fbLink.appendChild(fbLabel);
    const t2 = figma.createText();
    t2.name = "text-2";
    t2.fontName = { family: "Inter", style: "Regular" };
    t2.characters = "and";
    await ApplyTextStyle(t2, "B1 Regular");
    await ApplyFill(t2, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    linksRow.appendChild(t2);
    const twLink = figma.createFrame();
    twLink.name = "Link/Appearance=default, State=default";
    linksRow.appendChild(twLink);
    const twLabel = figma.createText();
    twLabel.name = "label";
    twLabel.characters = "Twitter.";
    twLink.appendChild(twLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
