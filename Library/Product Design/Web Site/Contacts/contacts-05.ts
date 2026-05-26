/**
 * @file contacts-05.ts
 * @description Schwarzgewalt Contacts-05 — map + centered heading + form + dark info bar + social icons
 * @category Contacts
 * @author Amelia
 * @created 2026-05-04
 */
export function buildContacts05(rootFrameId: string): string {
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
    async function styleIcon(icon, sizeToken, colorToken, strokeToken) {
      const px = ResolveTokenValue(sizeToken, 24);
      icon.resize(px, px);
      try { await BindToken(icon, "width", sizeToken); } catch (e) {}
      try { await BindToken(icon, "height", sizeToken); } catch (e) {}
      const vectors = icon.findAll(function (n) { return 'strokes' in n && Array.isArray(n.strokes) && n.strokes.length > 0; });
      for (const v of vectors) {
        try { await BindStrokeColor(v, colorToken); } catch (e) {}
        if (strokeToken) {
          v.strokeWeight = ResolveTokenValue(strokeToken, 2);
          try { await BindToken(v, "strokeWeight", strokeToken); } catch (e) {}
        }
      }
    }
    const section = figma.createFrame();
    section.name = "contacts-05";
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
    // Map placeholder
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
    formArea.name = "form-area";
    formArea.layoutMode = "VERTICAL";
    formArea.primaryAxisSizingMode = "AUTO";
    formArea.counterAxisSizingMode = "AUTO";
    formArea.primaryAxisAlignItems = "CENTER";
    formArea.counterAxisAlignItems = "CENTER";
    formArea.paddingTop = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(formArea, "paddingTop", "spacing/space/6");
    formArea.paddingBottom = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(formArea, "paddingBottom", "spacing/space/8");
    formArea.paddingLeft = 300;
    formArea.paddingRight = 300;
    formArea.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(formArea, "itemSpacing", "spacing/space/4");
    formArea.fills = [];
    section.appendChild(formArea);
    formArea.layoutSizingHorizontal = "FILL";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Contact Us";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    formArea.appendChild(heading);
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
    const emailInput = await createInput("input-email", "Email", form);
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
    btn.appendChild(btnLabel);
    // Dark info bar
    const infoBar = figma.createFrame();
    infoBar.name = "info-bar";
    infoBar.layoutMode = "HORIZONTAL";
    infoBar.primaryAxisSizingMode = "AUTO";
    infoBar.counterAxisSizingMode = "AUTO";
    infoBar.primaryAxisAlignItems = "CENTER";
    infoBar.counterAxisAlignItems = "CENTER";
    infoBar.paddingTop = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(infoBar, "paddingTop", "spacing/space/6");
    infoBar.paddingBottom = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(infoBar, "paddingBottom", "spacing/space/6");
    infoBar.paddingLeft = 150;
    infoBar.paddingRight = 150;
    infoBar.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(infoBar, "itemSpacing", "spacing/space/8");
    await ApplyFill(infoBar, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(infoBar);
    infoBar.layoutSizingHorizontal = "FILL";
    async function createInfoItem(name, iconName, text) {
      const item = figma.createFrame();
      item.name = name;
      item.layoutMode = "VERTICAL";
      item.primaryAxisSizingMode = "AUTO";
      item.counterAxisSizingMode = "AUTO";
      item.primaryAxisAlignItems = "CENTER";
      item.counterAxisAlignItems = "CENTER";
      item.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(item, "itemSpacing", "spacing/space/2");
      item.fills = [];
      infoBar.appendChild(item);
      item.layoutSizingHorizontal = "FILL";
      const icon = await CreateIconInstance("mail");
      icon.name = iconName;
      await styleIcon(icon, "icon/size/lg", "color/utility/foreground", "icon/stroke/medium");
      item.appendChild(icon);
      const label = figma.createText();
      label.name = "label";
      label.fontName = { family: "Inter", style: "Regular" };
      label.characters = text;
      await ApplyTextStyle(label, "B1 Regular");
      label.textAlignHorizontal = "CENTER";
      await ApplyFill(label, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      item.appendChild(label);
    }
    await createInfoItem("phone", "icon", "+44 (112) 123 752");
    await createInfoItem("address", "icon", "123 6th St.\\nMelbourne, FL 32904");
    await createInfoItem("email", "icon", "support@website.com");
    // Social icons row
    const socialRow = figma.createFrame();
    socialRow.name = "social-icons";
    socialRow.layoutMode = "HORIZONTAL";
    socialRow.primaryAxisSizingMode = "AUTO";
    socialRow.counterAxisSizingMode = "AUTO";
    socialRow.primaryAxisAlignItems = "CENTER";
    socialRow.counterAxisAlignItems = "CENTER";
    socialRow.paddingTop = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(socialRow, "paddingTop", "spacing/space/6");
    socialRow.paddingBottom = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(socialRow, "paddingBottom", "spacing/space/6");
    socialRow.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(socialRow, "itemSpacing", "spacing/space/3");
    socialRow.fills = [];
    section.appendChild(socialRow);
    socialRow.layoutSizingHorizontal = "FILL";
    const socialNames = ["twitter", "instagram", "facebook", "linkedin", "youtube"];
    for (const sn of socialNames) {
      const si = await CreateIconInstance(sn);
      si.name = \`Icon/\${sn}\`;
      await styleIcon(si, "icon/size/md", "color/utility/foreground", "icon/stroke/medium");
      socialRow.appendChild(si);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
