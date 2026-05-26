/**
 * @file forms-06.ts
 * @description Schwarzgewalt Forms-06 — centered register, company name, email, password/confirm row, checkbox + submit
 * @category Forms
 * @author Amelia
 * @created 2026-05-04
 */
export function buildForms06(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    const section = figma.createFrame();
    section.name = "forms-06";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10"); section.paddingBottom = ResolveTokenValue("spacing/space/10", 80); await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 300; section.paddingRight = 300;
    section.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(section, "itemSpacing", "spacing/space/2");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    async function createInput(name, placeholder, parent) {
      const input = figma.createFrame();
      input.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
      parent.appendChild(input);
      const text = figma.createText();
      text.name = "placeholder";
      text.fontName = { family: "Inter", style: "Regular" };
      text.characters = placeholder;
      await ApplyTextStyle(text, "B2 Regular");
      await ApplyFill(text, "color/neutral/400", { r: 0.6, g: 0.6, b: 0.6 });
      input.appendChild(text);
      return input;
    }
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Register";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const subtitle = figma.createText();
    subtitle.name = "subtitle";
    subtitle.fontName = { family: "Inter", style: "Regular" };
    subtitle.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.";
    await ApplyTextStyle(subtitle, "B1 Regular");
    subtitle.lineHeight = { value: 28, unit: "PIXELS" };
    subtitle.textAlignHorizontal = "CENTER";
    await ApplyFill(subtitle, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    section.appendChild(subtitle);
    subtitle.layoutSizingHorizontal = "FILL";
    const companyInput = await createInput("input-company", "Company Name", section);
    companyInput.layoutSizingHorizontal = "FILL";
    const emailInput = await createInput("input-email", "Email", section);
    emailInput.layoutSizingHorizontal = "FILL";
    // Password row
    const passRow = figma.createFrame();
    passRow.name = "password-row";
    passRow.layoutMode = "HORIZONTAL";
    passRow.primaryAxisSizingMode = "AUTO"; passRow.counterAxisSizingMode = "AUTO";
    passRow.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(passRow, "itemSpacing", "spacing/space/2");
    passRow.fills = [];
    section.appendChild(passRow);
    passRow.layoutSizingHorizontal = "FILL";
    const passInput = await createInput("input-password", "Password", passRow);
    passInput.layoutSizingHorizontal = "FILL";
    const confirmInput = await createInput("input-confirm-password", "Confirm Password", passRow);
    confirmInput.layoutSizingHorizontal = "FILL";
    // Checkbox row
    const checkRow = figma.createFrame();
    checkRow.name = "checkbox-row";
    checkRow.layoutMode = "HORIZONTAL";
    checkRow.primaryAxisSizingMode = "AUTO"; checkRow.counterAxisSizingMode = "AUTO";
    checkRow.counterAxisAlignItems = "CENTER";
    checkRow.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(checkRow, "itemSpacing", "spacing/space/1");
    checkRow.fills = [];
    section.appendChild(checkRow);
    const checkbox = figma.createRectangle();
    checkbox.name = "Checkbox/Size=md, Checked=unchecked, State=default";
    checkRow.appendChild(checkbox);
    const checkText = figma.createText();
    checkText.name = "text";
    checkText.fontName = { family: "Inter", style: "Regular" };
    checkText.characters = "I Read and Accept";
    await ApplyTextStyle(checkText, "B2 Regular");
    await ApplyFill(checkText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    checkRow.appendChild(checkText);
    const termsLink = figma.createFrame();
    termsLink.name = "Link/Appearance=default, State=default";
    checkRow.appendChild(termsLink);
    const termsLabel = figma.createText();
    termsLabel.name = "label";
    termsLabel.characters = "Terms and Conditions";
    termsLink.appendChild(termsLabel);
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    section.appendChild(btn);
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
