/**
 * @file contacts-10.ts
 * @description Schwarzgewalt Contacts-10 — centered heading + subtitle, left form / right map with showroom address
 * @category Contacts
 * @author Amelia
 * @created 2026-05-04
 */
export function buildContacts10(rootFrameId: string): string {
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
    section.name = "contacts-10";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "itemSpacing", "spacing/space/6");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    // Heading
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Contact Us";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const subtitle = figma.createText();
    subtitle.name = "subtitle";
    subtitle.fontName = { family: "Inter", style: "Regular" };
    subtitle.characters = "Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.";
    await ApplyTextStyle(subtitle, "B1 Regular");
    subtitle.lineHeight = { value: 28, unit: "PIXELS" };
    subtitle.textAlignHorizontal = "CENTER";
    await ApplyFill(subtitle, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    section.appendChild(subtitle);
    subtitle.layoutSizingHorizontal = "FILL";
    // Content row
    const contentRow = figma.createFrame();
    contentRow.name = "content";
    contentRow.layoutMode = "HORIZONTAL";
    contentRow.primaryAxisSizingMode = "AUTO";
    contentRow.counterAxisSizingMode = "AUTO";
    contentRow.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(contentRow, "itemSpacing", "spacing/space/8");
    contentRow.fills = [];
    section.appendChild(contentRow);
    contentRow.layoutSizingHorizontal = "FILL";
    // Left — form
    const form = figma.createFrame();
    form.name = "form";
    form.layoutMode = "VERTICAL";
    form.primaryAxisSizingMode = "AUTO";
    form.counterAxisSizingMode = "AUTO";
    form.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(form, "itemSpacing", "spacing/space/2");
    form.fills = [];
    contentRow.appendChild(form);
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
    const emailInput = await createInput("input-email", "Enter email", form);
    emailInput.layoutSizingHorizontal = "FILL";
    const subjectInput = await createInput("input-subject", "Subject", form);
    subjectInput.layoutSizingHorizontal = "FILL";
    const textarea = figma.createFrame();
    textarea.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    form.appendChild(textarea);
    textarea.layoutSizingHorizontal = "FILL";
    const textareaPlaceholder = figma.createText();
    textareaPlaceholder.name = "placeholder";
    textareaPlaceholder.characters = "How can we help?";
    textarea.appendChild(textareaPlaceholder);
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    form.appendChild(btn);
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);
    // Right — map + address
    const rightCol = figma.createFrame();
    rightCol.name = "location";
    rightCol.layoutMode = "VERTICAL";
    rightCol.primaryAxisSizingMode = "AUTO";
    rightCol.counterAxisSizingMode = "AUTO";
    rightCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(rightCol, "itemSpacing", "spacing/space/2");
    rightCol.fills = [];
    contentRow.appendChild(rightCol);
    rightCol.layoutSizingHorizontal = "FILL";
    const map = figma.createRectangle();
    map.name = "map";
    map.resize(400, 200);
    map.cornerRadius = 8;
    await ApplyFill(map, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    rightCol.appendChild(map);
    map.layoutSizingHorizontal = "FILL";
    const showroomTitle = figma.createText();
    showroomTitle.name = "title";
    showroomTitle.fontName = { family: "Inter", style: "Bold" };
    showroomTitle.characters = "Showroom";
    await ApplyTextStyle(showroomTitle, "B2 Regular");
    await ApplyFill(showroomTitle, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    rightCol.appendChild(showroomTitle);
    const address = figma.createText();
    address.name = "address";
    address.fontName = { family: "Inter", style: "Regular" };
    address.characters = "71 Pilgrim Avenue\\nChevy Chase, MD 20815";
    await ApplyTextStyle(address, "B2 Regular");
    address.lineHeight = { value: 24, unit: "PIXELS" };
    await ApplyFill(address, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    rightCol.appendChild(address);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
