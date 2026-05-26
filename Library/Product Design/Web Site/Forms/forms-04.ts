/**
 * @file forms-04.ts
 * @description Schwarzgewalt Forms-04 — left-aligned sign up heading + subtitle, email, password, submit
 * @category Forms
 * @author Amelia
 * @created 2026-05-04
 */
export function buildForms04(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    const section = figma.createFrame();
    section.name = "forms-04";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "MIN";
    section.counterAxisAlignItems = "MIN";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10"); section.paddingBottom = ResolveTokenValue("spacing/space/10", 80); await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150; section.paddingRight = 150;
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
    // Content wrapper (narrower left column)
    const content = figma.createFrame();
    content.name = "content";
    content.layoutMode = "VERTICAL";
    content.primaryAxisSizingMode = "AUTO";
    content.counterAxisSizingMode = "FIXED";
    content.resize(500, 400);
    content.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(content, "itemSpacing", "spacing/space/2");
    content.fills = [];
    section.appendChild(content);
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Sign Up";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    content.appendChild(heading);
    const subtitle = figma.createText();
    subtitle.name = "subtitle";
    subtitle.fontName = { family: "Inter", style: "Regular" };
    subtitle.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.";
    await ApplyTextStyle(subtitle, "B1 Regular");
    subtitle.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(subtitle, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    content.appendChild(subtitle);
    subtitle.layoutSizingHorizontal = "FILL";
    const emailInput = await createInput("input-email", "Email", content);
    emailInput.layoutSizingHorizontal = "FILL";
    const passInput = await createInput("input-password", "Password", content);
    passInput.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    content.appendChild(btn);
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
