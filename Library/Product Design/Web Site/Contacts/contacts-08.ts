/**
 * @file contacts-08.ts
 * @description Schwarzgewalt Contacts-08 — gray header bar, left contact info (support/sales/general), right detailed form
 * @category Contacts
 * @author Amelia
 * @created 2026-05-04
 */
export function buildContacts08(rootFrameId: string): string {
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
    section.name = "contacts-08";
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
    // Gray header bar
    const header = figma.createFrame();
    header.name = "header";
    header.layoutMode = "VERTICAL";
    header.primaryAxisSizingMode = "AUTO";
    header.counterAxisSizingMode = "AUTO";
    header.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(header, "paddingTop", "spacing/space/10");
    header.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(header, "paddingBottom", "spacing/space/10");
    header.paddingLeft = 150;
    header.paddingRight = 150;
    header.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(header, "itemSpacing", "spacing/space/2");
    await ApplyFill(header, "color/neutral/100", { r: 0.94, g: 0.94, b: 0.94 });
    section.appendChild(header);
    header.layoutSizingHorizontal = "FILL";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Contact Us";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    header.appendChild(heading);
    const headerDesc = figma.createText();
    headerDesc.name = "description";
    headerDesc.fontName = { family: "Inter", style: "Regular" };
    headerDesc.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.";
    await ApplyTextStyle(headerDesc, "B1 Regular");
    headerDesc.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(headerDesc, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    header.appendChild(headerDesc);
    headerDesc.layoutSizingHorizontal = "FILL";
    // Content row
    const contentRow = figma.createFrame();
    contentRow.name = "content";
    contentRow.layoutMode = "HORIZONTAL";
    contentRow.primaryAxisSizingMode = "AUTO";
    contentRow.counterAxisSizingMode = "AUTO";
    contentRow.paddingTop = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(contentRow, "paddingTop", "spacing/space/8");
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
    leftCol.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(leftCol, "itemSpacing", "spacing/space/4");
    leftCol.fills = [];
    contentRow.appendChild(leftCol);
    leftCol.layoutSizingHorizontal = "FILL";
    const infoHeading = figma.createText();
    infoHeading.name = "heading";
    infoHeading.fontName = { family: "Inter", style: "Bold" };
    infoHeading.characters = "Call or email";
    await ApplyTextStyle(infoHeading, "H4 Headline");
    await ApplyFill(infoHeading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    leftCol.appendChild(infoHeading);
    const infoDesc = figma.createText();
    infoDesc.name = "description";
    infoDesc.fontName = { family: "Inter", style: "Regular" };
    infoDesc.characters = "Support, Sales, and Account Management services are currently available in English";
    await ApplyTextStyle(infoDesc, "B2 Regular");
    infoDesc.lineHeight = { value: 24, unit: "PIXELS" };
    await ApplyFill(infoDesc, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    leftCol.appendChild(infoDesc);
    infoDesc.layoutSizingHorizontal = "FILL";
    async function createContactBlock(title, phone, linkText, desc) {
      const block = figma.createFrame();
      block.name = title.toLowerCase();
      block.layoutMode = "VERTICAL";
      block.primaryAxisSizingMode = "AUTO";
      block.counterAxisSizingMode = "AUTO";
      block.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(block, "itemSpacing", "spacing/space/1");
      block.fills = [];
      leftCol.appendChild(block);
      block.layoutSizingHorizontal = "FILL";
      const t = figma.createText();
      t.name = "title";
      t.fontName = { family: "Inter", style: "Bold" };
      t.characters = title;
      await ApplyTextStyle(t, "H5 Headline");
      await ApplyFill(t, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      block.appendChild(t);
      if (phone) {
        const p = figma.createText();
        p.name = "phone";
        p.fontName = { family: "Inter", style: "Regular" };
        p.characters = phone;
        await ApplyTextStyle(p, "B2 Regular");
        await ApplyFill(p, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
        block.appendChild(p);
      }
      const lf = figma.createFrame();
      lf.name = "Link/Appearance=default, State=default";
      block.appendChild(lf);
      const ll = figma.createText();
      ll.name = "label";
      ll.characters = linkText;
      lf.appendChild(ll);
      if (desc) {
        const d = figma.createText();
        d.name = "description";
        d.fontName = { family: "Inter", style: "Regular" };
        d.characters = desc;
        await ApplyTextStyle(d, "B2 Regular");
        d.lineHeight = { value: 24, unit: "PIXELS" };
        await ApplyFill(d, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
        block.appendChild(d);
        d.layoutSizingHorizontal = "FILL";
      }
    }
    await createContactBlock("Support", "+800 3005 4300", "Contact Support", "Our technical support is available by phone or email from 11am to 11pm BST, Monday through Friday.");
    await createContactBlock("Sales", "+800 3005 4300", "Contact Sales", "Our technical support is available by phone or email from 11am to 11pm BST, Monday through Friday.");
    await createContactBlock("General inquiries", null, "hello@website.com", null);
    // Right column — form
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
    const formHeading = figma.createText();
    formHeading.name = "heading";
    formHeading.fontName = { family: "Inter", style: "Bold" };
    formHeading.characters = "Drop us a line";
    await ApplyTextStyle(formHeading, "H4 Headline");
    await ApplyFill(formHeading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    rightCol.appendChild(formHeading);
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
    // Name row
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
    const firstName = await createInput("input-first-name", "First name", nameRow);
    firstName.layoutSizingHorizontal = "FILL";
    const lastName = await createInput("input-last-name", "Last name", nameRow);
    lastName.layoutSizingHorizontal = "FILL";
    const companyInput = await createInput("input-company", "Company Name", rightCol);
    companyInput.layoutSizingHorizontal = "FILL";
    const emailInput = await createInput("input-email", "Email", rightCol);
    emailInput.layoutSizingHorizontal = "FILL";
    // Phone/Country row
    const phoneRow = figma.createFrame();
    phoneRow.name = "phone-row";
    phoneRow.layoutMode = "HORIZONTAL";
    phoneRow.primaryAxisSizingMode = "AUTO";
    phoneRow.counterAxisSizingMode = "AUTO";
    phoneRow.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(phoneRow, "itemSpacing", "spacing/space/2");
    phoneRow.fills = [];
    rightCol.appendChild(phoneRow);
    phoneRow.layoutSizingHorizontal = "FILL";
    const phoneInput = await createInput("input-phone", "Phone", phoneRow);
    phoneInput.layoutSizingHorizontal = "FILL";
    const countryInput = await createInput("input-country", "Country", phoneRow);
    countryInput.layoutSizingHorizontal = "FILL";
    // Select department
    const selectInput = await createInput("input-department", "Select Department", rightCol);
    selectInput.layoutSizingHorizontal = "FILL";
    // Textarea
    const textarea = figma.createFrame();
    textarea.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    rightCol.appendChild(textarea);
    textarea.layoutSizingHorizontal = "FILL";
    const textareaPlaceholder = figma.createText();
    textareaPlaceholder.name = "placeholder";
    textareaPlaceholder.characters = "How can we help?";
    textarea.appendChild(textareaPlaceholder);
    // Submit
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
