/**
 * @file contacts-07.ts
 * @description Schwarzgewalt Contacts-07 — centered heading + subtitle, labeled form, right-aligned dark submit, bottom map
 * @category Contacts
 * @author Amelia
 * @created 2026-05-04
 */
export function buildContacts07(rootFrameId: string): string {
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
    section.name = "contacts-07";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "CENTER";
    section.itemSpacing = ResolveTokenValue("spacing/space/none", 0);
    await BindToken(section, "itemSpacing", "spacing/space/none");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    // Form area
    const formArea = figma.createFrame();
    formArea.name = "form-area";
    formArea.layoutMode = "VERTICAL";
    formArea.primaryAxisSizingMode = "AUTO";
    formArea.counterAxisSizingMode = "AUTO";
    formArea.primaryAxisAlignItems = "CENTER";
    formArea.counterAxisAlignItems = "CENTER";
    formArea.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(formArea, "paddingTop", "spacing/space/10");
    formArea.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(formArea, "paddingBottom", "spacing/space/10");
    formArea.paddingLeft = 300;
    formArea.paddingRight = 300;
    formArea.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(formArea, "itemSpacing", "spacing/space/4");
    formArea.fills = [];
    section.appendChild(formArea);
    formArea.layoutSizingHorizontal = "FILL";
    // Heading
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Contact Us";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    formArea.appendChild(heading);
    // Subtitle with link
    const subtitleRow = figma.createFrame();
    subtitleRow.name = "subtitle-row";
    subtitleRow.layoutMode = "HORIZONTAL";
    subtitleRow.primaryAxisSizingMode = "AUTO";
    subtitleRow.counterAxisSizingMode = "AUTO";
    subtitleRow.primaryAxisAlignItems = "CENTER";
    subtitleRow.itemSpacing = 4;
    subtitleRow.fills = [];
    formArea.appendChild(subtitleRow);
    const sub1 = figma.createText();
    sub1.name = "subtitle";
    sub1.fontName = { family: "Inter", style: "Regular" };
    sub1.characters = "If you're already an active user, please";
    await ApplyTextStyle(sub1, "B1 Regular");
    await ApplyFill(sub1, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    subtitleRow.appendChild(sub1);
    const linkFrame = figma.createFrame();
    linkFrame.name = "Link/Appearance=default, State=default";
    subtitleRow.appendChild(linkFrame);
    const linkLabel = figma.createText();
    linkLabel.name = "label";
    linkLabel.characters = "sign in";
    linkFrame.appendChild(linkLabel);
    const sub2 = figma.createText();
    sub2.name = "subtitle-2";
    sub2.fontName = { family: "Inter", style: "Regular" };
    sub2.characters = "before contacting us.";
    await ApplyTextStyle(sub2, "B1 Regular");
    await ApplyFill(sub2, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    subtitleRow.appendChild(sub2);
    // Form
    const form = figma.createFrame();
    form.name = "form";
    form.layoutMode = "VERTICAL";
    form.primaryAxisSizingMode = "AUTO";
    form.counterAxisSizingMode = "AUTO";
    form.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(form, "itemSpacing", "spacing/space/2");
    form.fills = [];
    formArea.appendChild(form);
    form.layoutSizingHorizontal = "FILL";
    async function createLabeledInput(name, labelText, parent) {
      const wrapper = figma.createFrame();
      wrapper.name = name;
      wrapper.layoutMode = "VERTICAL";
      wrapper.primaryAxisSizingMode = "AUTO";
      wrapper.counterAxisSizingMode = "AUTO";
      wrapper.itemSpacing = 6;
      wrapper.fills = [];
      parent.appendChild(wrapper);
      const label = figma.createText();
      label.name = "label";
      label.fontName = { family: "Inter", style: "Regular" };
      label.characters = labelText;
      await ApplyTextStyle(label, "B2 Regular");
      await ApplyFill(label, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      wrapper.appendChild(label);
      const input = figma.createFrame();
      input.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
      wrapper.appendChild(input);
      input.layoutSizingHorizontal = "FILL";
      const placeholder = figma.createText();
      placeholder.name = "placeholder";
      placeholder.fontName = { family: "Inter", style: "Regular" };
      placeholder.characters = " ";
      await ApplyTextStyle(placeholder, "B2 Regular");
      await ApplyFill(placeholder, "color/neutral/400", { r: 0.6, g: 0.6, b: 0.6 });
      input.appendChild(placeholder);
      return wrapper;
    }
    const emailField = await createLabeledInput("input-email", "Your Email Address", form);
    emailField.layoutSizingHorizontal = "FILL";
    const subjectField = await createLabeledInput("input-subject", "Subject (optional but helpful)", form);
    subjectField.layoutSizingHorizontal = "FILL";
    // Textarea with label
    const textareaWrapper = figma.createFrame();
    textareaWrapper.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    form.appendChild(textareaWrapper);
    textareaWrapper.layoutSizingHorizontal = "FILL";
    const textareaLabel = figma.createText();
    textareaLabel.name = "label";
    textareaLabel.characters = "How can we help?";
    textareaWrapper.appendChild(textareaLabel);
    const textarea = figma.createFrame();
    textarea.name = "TextArea/Appearance=standard, State=default, Monospaced=false";
    textareaWrapper.appendChild(textarea);
    textarea.layoutSizingHorizontal = "FILL";
    // Submit right-aligned
    const btnWrapper = figma.createFrame();
    btnWrapper.name = "btn-wrapper";
    btnWrapper.layoutMode = "HORIZONTAL";
    btnWrapper.primaryAxisSizingMode = "AUTO";
    btnWrapper.counterAxisSizingMode = "AUTO";
    btnWrapper.primaryAxisAlignItems = "MAX";
    btnWrapper.fills = [];
    form.appendChild(btnWrapper);
    btnWrapper.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    btnWrapper.appendChild(btn);
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);
    // Map at bottom
    const map = figma.createRectangle();
    map.name = "map";
    map.resize(ResolveTokenValue("grid/device/desktop", 1440), 300);
    await BindToken(map, "width", "grid/device/desktop");
    map.cornerRadius = 0;
    await ApplyFill(map, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(map);
    map.layoutSizingHorizontal = "FILL";root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
