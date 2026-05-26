/**
 * @file contacts-06.ts
 * @description Schwarzgewalt Contacts-06 — map + labeled form fields (2-col name, email, subject, textarea) + centered submit
 * @category Contacts
 * @author Amelia
 * @created 2026-05-04
 */
export function buildContacts06(rootFrameId: string): string {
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
    section.name = "contacts-06";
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
    // Map
    const map = figma.createRectangle();
    map.name = "map";
    map.resize(ResolveTokenValue("grid/device/desktop", 1440), 300);
    await BindToken(map, "width", "grid/device/desktop");
    map.cornerRadius = 0;
    await ApplyFill(map, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(map);
    map.layoutSizingHorizontal = "FILL";
    // Form area
    const formArea = figma.createFrame();
    formArea.name = "form";
    formArea.layoutMode = "VERTICAL";
    formArea.primaryAxisSizingMode = "AUTO";
    formArea.counterAxisSizingMode = "AUTO";
    formArea.paddingTop = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(formArea, "paddingTop", "spacing/space/6");
    formArea.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(formArea, "paddingBottom", "spacing/space/10");
    formArea.paddingLeft = 150;
    formArea.paddingRight = 150;
    formArea.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(formArea, "itemSpacing", "spacing/space/2");
    formArea.fills = [];
    section.appendChild(formArea);
    formArea.layoutSizingHorizontal = "FILL";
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
    // Name row
    const nameRow = figma.createFrame();
    nameRow.name = "name-row";
    nameRow.layoutMode = "HORIZONTAL";
    nameRow.primaryAxisSizingMode = "AUTO";
    nameRow.counterAxisSizingMode = "AUTO";
    nameRow.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(nameRow, "itemSpacing", "spacing/space/2");
    nameRow.fills = [];
    formArea.appendChild(nameRow);
    nameRow.layoutSizingHorizontal = "FILL";
    const firstName = await createLabeledInput("input-first-name", "First Name", nameRow);
    firstName.layoutSizingHorizontal = "FILL";
    const lastName = await createLabeledInput("input-last-name", "Last Name", nameRow);
    lastName.layoutSizingHorizontal = "FILL";
    const emailField = await createLabeledInput("input-email", "Your Email", formArea);
    emailField.layoutSizingHorizontal = "FILL";
    const subjectField = await createLabeledInput("input-subject", "Subject (optional but helpful)", formArea);
    subjectField.layoutSizingHorizontal = "FILL";
    // Textarea with label
    const textareaWrapper = figma.createFrame();
    textareaWrapper.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    formArea.appendChild(textareaWrapper);
    textareaWrapper.layoutSizingHorizontal = "FILL";
    const textareaLabel = figma.createText();
    textareaLabel.name = "label";
    textareaLabel.characters = "How can we help?";
    textareaWrapper.appendChild(textareaLabel);
    const textarea = figma.createFrame();
    textarea.name = "TextArea/Appearance=standard, State=default, Monospaced=false";
    textareaWrapper.appendChild(textarea);
    textarea.layoutSizingHorizontal = "FILL";
    // Submit centered
    const btnWrapper = figma.createFrame();
    btnWrapper.name = "btn-wrapper";
    btnWrapper.layoutMode = "HORIZONTAL";
    btnWrapper.primaryAxisSizingMode = "AUTO";
    btnWrapper.counterAxisSizingMode = "AUTO";
    btnWrapper.primaryAxisAlignItems = "CENTER";
    btnWrapper.fills = [];
    formArea.appendChild(btnWrapper);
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
