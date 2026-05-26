/**
 * @file contacts-02.ts
 * @description Schwarzgewalt Contacts-02 — dark bg, centered heading, 3-col input row + form + centered submit
 * @category Contacts
 * @author Amelia
 * @created 2026-05-04
 */
export function buildContacts02(rootFrameId: string): string {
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
    section.name = "contacts-02";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/foreground", { r: 0.13, g: 0.13, b: 0.13 });
    section.y = maxY + 100;
    // Heading
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Contact Us";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(heading);
    const subtitle = figma.createText();
    subtitle.name = "subtitle";
    subtitle.fontName = { family: "Inter", style: "Regular" };
    subtitle.characters = "We love to hear from you!";
    await ApplyTextStyle(subtitle, "H4 Headline");
    subtitle.textAlignHorizontal = "CENTER";
    await ApplyFill(subtitle, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(subtitle);
    // Form container
    const form = figma.createFrame();
    form.name = "form";
    form.layoutMode = "VERTICAL";
    form.primaryAxisSizingMode = "AUTO";
    form.counterAxisSizingMode = "AUTO";
    form.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(form, "itemSpacing", "spacing/space/2");
    form.fills = [];
    section.appendChild(form);
    form.layoutSizingHorizontal = "FILL";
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
    // 3-col input row
    const inputRow = figma.createFrame();
    inputRow.name = "input-row";
    inputRow.layoutMode = "HORIZONTAL";
    inputRow.primaryAxisSizingMode = "AUTO";
    inputRow.counterAxisSizingMode = "AUTO";
    inputRow.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(inputRow, "itemSpacing", "spacing/space/2");
    inputRow.fills = [];
    form.appendChild(inputRow);
    inputRow.layoutSizingHorizontal = "FILL";
    const nameInput = await createInput("input-name", "Name", inputRow);
    nameInput.layoutSizingHorizontal = "FILL";
    const emailInput = await createInput("input-email", "Email", inputRow);
    emailInput.layoutSizingHorizontal = "FILL";
    const phoneInput = await createInput("input-phone", "Phone (optional)", inputRow);
    phoneInput.layoutSizingHorizontal = "FILL";
    // Subject
    const subjectInput = await createInput("input-subject", "Subject", form);
    subjectInput.layoutSizingHorizontal = "FILL";
    // Textarea
    const textarea = figma.createFrame();
    textarea.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    form.appendChild(textarea);
    textarea.layoutSizingHorizontal = "FILL";
    const textareaPlaceholder = figma.createText();
    textareaPlaceholder.name = "placeholder";
    textareaPlaceholder.characters = "How can we help?";
    textarea.appendChild(textareaPlaceholder);
    // Submit button (centered)
    const btnWrapper = figma.createFrame();
    btnWrapper.name = "btn-wrapper";
    btnWrapper.layoutMode = "HORIZONTAL";
    btnWrapper.primaryAxisSizingMode = "AUTO";
    btnWrapper.counterAxisSizingMode = "AUTO";
    btnWrapper.primaryAxisAlignItems = "CENTER";
    btnWrapper.fills = [];
    form.appendChild(btnWrapper);
    btnWrapper.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    btnWrapper.appendChild(btn);
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
