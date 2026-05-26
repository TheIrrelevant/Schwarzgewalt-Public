/**
 * @file contacts-01.ts
 * @description Schwarzgewalt Contacts-01 — map placeholder + left contact info / right contact form
 * @category Contacts
 * @author Amelia
 * @created 2026-05-04
 */
export function buildContacts01(rootFrameId: string): string {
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
    section.name = "contacts-01";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "MIN";
    section.counterAxisAlignItems = "CENTER";
    section.itemSpacing = ResolveTokenValue("spacing/space/none", 0);
    await BindToken(section, "itemSpacing", "spacing/space/none");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    // Map placeholder
    const map = figma.createRectangle();
    map.name = "map";
    map.resize(ResolveTokenValue("grid/device/desktop", 1440), 300);
    await BindToken(map, "width", "grid/device/desktop");
    map.cornerRadius = 0;
    await ApplyFill(map, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(map);
    map.layoutSizingHorizontal = "FILL";
    // Content row
    const contentRow = figma.createFrame();
    contentRow.name = "content";
    contentRow.layoutMode = "HORIZONTAL";
    contentRow.primaryAxisSizingMode = "AUTO";
    contentRow.counterAxisSizingMode = "AUTO";
    contentRow.paddingTop = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(contentRow, "paddingTop", "spacing/space/6");
    contentRow.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(contentRow, "paddingBottom", "spacing/space/10");
    contentRow.paddingLeft = 150;
    contentRow.paddingRight = 150;
    contentRow.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(contentRow, "itemSpacing", "spacing/space/8");
    contentRow.fills = [];
    section.appendChild(contentRow);
    contentRow.layoutSizingHorizontal = "FILL";
    // Left column — contact info
    const leftCol = figma.createFrame();
    leftCol.name = "info";
    leftCol.layoutMode = "VERTICAL";
    leftCol.primaryAxisSizingMode = "AUTO";
    leftCol.counterAxisSizingMode = "AUTO";
    leftCol.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(leftCol, "itemSpacing", "spacing/space/3");
    leftCol.fills = [];
    contentRow.appendChild(leftCol);
    leftCol.layoutSizingHorizontal = "FILL";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Contact Us";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    leftCol.appendChild(heading);
    const desc1 = figma.createText();
    desc1.name = "description-1";
    desc1.fontName = { family: "Inter", style: "Regular" };
    desc1.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove.";
    await ApplyTextStyle(desc1, "B1 Regular");
    desc1.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(desc1, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    leftCol.appendChild(desc1);
    desc1.layoutSizingHorizontal = "FILL";
    const desc2 = figma.createText();
    desc2.name = "description-2";
    desc2.fontName = { family: "Inter", style: "Regular" };
    desc2.characters = "It is a paradisematic country, in which roasted parts of sentences fly into your mouth.";
    await ApplyTextStyle(desc2, "B1 Regular");
    desc2.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(desc2, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    leftCol.appendChild(desc2);
    desc2.layoutSizingHorizontal = "FILL";
    // Email link
    const emailRow = figma.createFrame();
    emailRow.name = "Link/Appearance=default, State=default";
    leftCol.appendChild(emailRow);
    const emailLabel = figma.createText();
    emailLabel.name = "label";
    emailLabel.characters = "Email:";
    emailRow.appendChild(emailLabel);
    const emailValue = figma.createText();
    emailValue.name = "value";
    emailValue.characters = "hello@website.com";
    emailRow.appendChild(emailValue);
    // Phone link
    const phoneRow = figma.createFrame();
    phoneRow.name = "Link/Appearance=default, State=default";
    leftCol.appendChild(phoneRow);
    const phoneLabel = figma.createText();
    phoneLabel.name = "label";
    phoneLabel.characters = "Phone:";
    phoneRow.appendChild(phoneLabel);
    const phoneValue = figma.createText();
    phoneValue.name = "value";
    phoneValue.characters = "+44 123 123 1232";
    phoneRow.appendChild(phoneValue);
    // Right column — contact form
    const rightCol = figma.createFrame();
    rightCol.name = "form";
    rightCol.layoutMode = "VERTICAL";
    rightCol.primaryAxisSizingMode = "AUTO";
    rightCol.counterAxisSizingMode = "AUTO";
    rightCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(rightCol, "itemSpacing", "spacing/space/2");
    rightCol.fills = [];
    contentRow.appendChild(rightCol);
    rightCol.layoutSizingHorizontal = "FILL";
    // Name row (first + last)
    const nameRow = figma.createFrame();
    nameRow.name = "name-row";
    nameRow.layoutMode = "HORIZONTAL";
    nameRow.primaryAxisSizingMode = "AUTO";
    nameRow.counterAxisSizingMode = "AUTO";
    nameRow.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(nameRow, "itemSpacing", "spacing/space/2");
    nameRow.fills = [];
    rightCol.appendChild(nameRow);
    nameRow.layoutSizingHorizontal = "FILL";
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
    const firstName = await createInput("input-first-name", "First name", nameRow);
    firstName.layoutSizingHorizontal = "FILL";
    const lastName = await createInput("input-last-name", "Last name", nameRow);
    lastName.layoutSizingHorizontal = "FILL";
    const emailInput = await createInput("input-email", "Enter email", rightCol);
    emailInput.layoutSizingHorizontal = "FILL";
    const subjectInput = await createInput("input-subject", "Subject", rightCol);
    subjectInput.layoutSizingHorizontal = "FILL";
    // Textarea
    const textarea = figma.createFrame();
    textarea.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    rightCol.appendChild(textarea);
    textarea.layoutSizingHorizontal = "FILL";
    const textareaPlaceholder = figma.createText();
    textareaPlaceholder.name = "placeholder";
    textareaPlaceholder.characters = "How can we help?";
    textarea.appendChild(textareaPlaceholder);
    // Submit button
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    rightCol.appendChild(btn);
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
