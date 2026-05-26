/**
 * @file contents-23.ts
 * @description Schwarzgewalt Contents-23 — left phone mockup + right icon+h1+lead+two buttons
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents23(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-23";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const phoneMockup = figma.createRectangle();
    phoneMockup.name = "phone-mockup";
    phoneMockup.resize(200, 400);
    phoneMockup.cornerRadius = 16;
    await ApplyFill(phoneMockup, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(phoneMockup);
    const textCol = figma.createFrame();
    textCol.name = "text-content";
    textCol.layoutMode = "VERTICAL";
    textCol.primaryAxisSizingMode = "AUTO";
    textCol.counterAxisSizingMode = "FIXED";
    textCol.counterAxisAlignItems = "MIN";
    textCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(textCol, "itemSpacing", "spacing/space/2");
    textCol.fills = [];
    section.appendChild(textCol);
    textCol.layoutSizingHorizontal = "FILL";
    const icon = await CreateIconInstance("sparkles");
    icon.name = "Icon/sparkles";
    icon.resize(48, 48);
    textCol.appendChild(icon);
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    textCol.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts";
    textCol.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const btnRow = figma.createFrame();
    btnRow.name = "buttons";
    btnRow.layoutMode = "HORIZONTAL";
    btnRow.primaryAxisSizingMode = "AUTO";
    btnRow.counterAxisSizingMode = "AUTO";
    btnRow.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(btnRow, "itemSpacing", "spacing/space/2");
    btnRow.fills = [];
    textCol.appendChild(btnRow);
    const btn1 = figma.createFrame();
    btn1.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
    const btn1Label = figma.createText();
    btn1Label.name = "label";
    btn1Label.characters = "Download";
    btn1.appendChild(btn1Label);
    btnRow.appendChild(btn1);
    const btn2 = figma.createFrame();
    btn2.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
    const btn2Label = figma.createText();
    btn2Label.name = "label";
    btn2Label.characters = "Register";
    btn2.appendChild(btn2Label);
    btnRow.appendChild(btn2);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
