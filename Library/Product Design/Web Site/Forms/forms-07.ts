/**
 * @file forms-07.ts
 * @description Schwarzgewalt Forms-07 — centered login, email, password with recover link, outline submit
 * @category Forms
 * @author Amelia
 * @created 2026-05-04
 */
export function buildForms07(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    const section = figma.createFrame();
    section.name = "forms-07";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10"); section.paddingBottom = ResolveTokenValue("spacing/space/10", 80); await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 350; section.paddingRight = 350;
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
    heading.characters = "Log In";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const emailInput = await createInput("input-email", "Email", section);
    emailInput.layoutSizingHorizontal = "FILL";
    const passInput = await createInput("input-password", "Password", section);
    passInput.layoutSizingHorizontal = "FILL";
    // Recover password link (right-aligned)
    const recoverWrapper = figma.createFrame();
    recoverWrapper.name = "recover-wrapper";
    recoverWrapper.layoutMode = "HORIZONTAL";
    recoverWrapper.primaryAxisSizingMode = "AUTO";
    recoverWrapper.counterAxisSizingMode = "AUTO";
    recoverWrapper.primaryAxisAlignItems = "MAX";
    recoverWrapper.fills = [];
    section.appendChild(recoverWrapper);
    recoverWrapper.layoutSizingHorizontal = "FILL";
    const recoverLink = figma.createFrame();
    recoverLink.name = "Link/Appearance=default, State=default";
    recoverWrapper.appendChild(recoverLink);
    const recoverLabel = figma.createText();
    recoverLabel.name = "label";
    recoverLabel.characters = "Recover Password";
    recoverLink.appendChild(recoverLabel);
    // Outline button
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=true, State=default";
    section.appendChild(btn);
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
