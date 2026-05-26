/**
 * @file call-to-action-22.ts
 * @description Schwarzgewalt CTA-22 — centered heading + lead + button top, 4 feature cards below
 * @category Call To Action
 * @author Amelia
 * @created 2026-05-03
 */
export function buildCallToAction22(rootFrameId: string): string {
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
    section.name = "call-to-action-22";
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
    const top = figma.createFrame();
    top.name = "top-content";
    top.layoutMode = "VERTICAL";
    top.primaryAxisSizingMode = "AUTO";
    top.counterAxisSizingMode = "AUTO";
    top.primaryAxisAlignItems = "CENTER";
    top.counterAxisAlignItems = "CENTER";
    top.paddingLeft = 200;
    top.paddingRight = 200;
    top.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(top, "itemSpacing", "spacing/space/3");
    top.fills = [];
    section.appendChild(top);
    top.layoutSizingHorizontal = "FILL";
    top.layoutSizingVertical = "HUG";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    top.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "description";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia.";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.lineHeight = { value: 28, unit: "PIXELS" };
    await ApplyFill(lead, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    lead.textAlignHorizontal = "CENTER";
    top.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    top.appendChild(btn);
    btn.layoutSizingVertical = "HUG";
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Call to Action";
    btn.appendChild(btnLabel);
    const cardsRow = figma.createFrame();
    cardsRow.name = "cards";
    cardsRow.layoutMode = "HORIZONTAL";
    cardsRow.primaryAxisSizingMode = "AUTO";
    cardsRow.counterAxisSizingMode = "AUTO";
    cardsRow.primaryAxisAlignItems = "CENTER";
    cardsRow.counterAxisAlignItems = "MIN";
    cardsRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(cardsRow, "itemSpacing", "spacing/space/4");
    cardsRow.fills = [];
    section.appendChild(cardsRow);
    cardsRow.layoutSizingHorizontal = "FILL";
    cardsRow.layoutSizingVertical = "HUG";
    const features = [
      ["Feature One", "Far far away, behind the word mountains, far from the countries"],
      ["Feature Two", "Separated they live in Bookmarksgrove right at the coast"],
      ["Feature Three", "A small river named Duden flows by their place and supplies it"],
      ["Feature Four", "Far far away, behind the word mountains, far from the countries"]
    ];
    for (let i = 0; i < features.length; i++) {
      const card = figma.createFrame();
      card.name = "Card";
      cardsRow.appendChild(card);
      card.layoutSizingHorizontal = "FILL";
      card.layoutSizingVertical = "HUG";
      const icon = await CreateIconInstance("arrow-right");
      icon.name = "Icon/arrow-right";
      icon.resize(48, 48);
      card.appendChild(icon);
      const title = figma.createText();
      title.name = "title";
      title.fontName = { family: "Inter", style: "Bold" };
      title.characters = features[i][0];
      await ApplyTextStyle(title, "H5 Headline");
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      title.textAlignHorizontal = "CENTER";
      card.appendChild(title);
      const desc = figma.createText();
      desc.name = "description";
      desc.fontName = { family: "Inter", style: "Regular" };
      desc.characters = features[i][1];
      await ApplyTextStyle(desc, "B2 Regular");
      desc.lineHeight = { value: 24, unit: "PIXELS" };
      await ApplyFill(desc, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      desc.textAlignHorizontal = "CENTER";
      card.appendChild(desc);
      desc.layoutSizingHorizontal = "FILL";
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
