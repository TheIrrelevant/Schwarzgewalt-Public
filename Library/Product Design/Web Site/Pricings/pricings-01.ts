/**
 * @file pricings-01.ts
 * @description Schwarzgewalt Pricings-01 — dark bg, centered heading, 3 pricing cards (Hobby/Professional/Business), middle card highlighted with top stroke
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings01(rootFrameId: string): string {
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
    section.name = "pricings-01";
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
    await ApplyFill(section, "color/utility/foreground", { r: 0.13, g: 0.13, b: 0.13 });
    section.y = maxY + 100;
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Pricing";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(heading);
    const cardsRow = figma.createFrame();
    cardsRow.name = "cards";
    cardsRow.layoutMode = "HORIZONTAL";
    cardsRow.primaryAxisSizingMode = "AUTO";
    cardsRow.counterAxisSizingMode = "AUTO";
    cardsRow.counterAxisAlignItems = "CENTER";
    cardsRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(cardsRow, "itemSpacing", "spacing/space/4");
    cardsRow.fills = [];
    section.appendChild(cardsRow);
    cardsRow.layoutSizingHorizontal = "FILL";
    const plans = [
      { name: "Hobby", price: "\\$9 / month", desc: "Even the all-powerful Pointing has no control about.", highlight: false },
      { name: "Professional", price: "\\$19 / month", desc: "Far far away, behind the word mountains, far from.", highlight: true },
      { name: "Business", price: "\\$49 / month", desc: "Wild Question Marks, but the Little Blind Text didn't listen.", highlight: false }
    ];
    for (let i = 0; i < plans.length; i++) {
      const p = plans[i];
      const card = figma.createFrame();
      card.name = "Card";
      cardsRow.appendChild(card);
      card.layoutSizingHorizontal = "FILL";
      const title = figma.createText();
      title.name = "title";
      title.fontName = { family: "Inter", style: "Bold" };
      title.characters = p.name;
      await ApplyTextStyle(title, "H4 Headline");
      title.textAlignHorizontal = "CENTER";
      await ApplyFill(title, p.highlight ? "color/primary/500" : "color/color-dark", p.highlight ? { r: 0.09, g: 0.45, b: 0.89 } : { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(title);
      const price = figma.createText();
      price.name = "price";
      price.fontName = { family: "Inter", style: "Bold" };
      price.characters = p.price;
      await ApplyTextStyle(price, "B1 Regular");
      price.textAlignHorizontal = "CENTER";
      await ApplyFill(price, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      card.appendChild(price);
      const desc = figma.createText();
      desc.name = "description";
      desc.fontName = { family: "Inter", style: "Regular" };
      desc.characters = p.desc;
      await ApplyTextStyle(desc, "B1 Regular");
      desc.textAlignHorizontal = "CENTER";
      desc.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(desc, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      card.appendChild(desc);
      desc.layoutSizingHorizontal = "FILL";
      const list = figma.createFrame();
      list.name = "features";
      list.layoutMode = "VERTICAL";
      list.primaryAxisSizingMode = "AUTO";
      list.counterAxisSizingMode = "AUTO";
      list.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(list, "itemSpacing", "spacing/space/2");
      list.paddingTop = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(list, "paddingTop", "spacing/space/3");
      list.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(list, "paddingBottom", "spacing/space/3");
      list.fills = [];
      card.appendChild(list);
      list.layoutSizingHorizontal = "FILL";
      for (let j = 1; j <= 3; j++) {
        const item = figma.createText();
        item.name = "item-" + j;
        item.fontName = { family: "Inter", style: "Regular" };
        item.characters = "•  Item " + j;
        await ApplyTextStyle(item, "B2 Regular");
        await ApplyFill(item, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        list.appendChild(item);
      }
      const btn = figma.createFrame();
      btn.name = p.highlight
        ? "Button/Size=md, Appearance=primary, Outline=false, State=default"
        : "Button/Size=md, Appearance=primary, Outline=true, State=default";
      card.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.fontName = { family: "Inter", style: "Bold" };
      btnLabel.characters = "Subscribe";
      btn.appendChild(btnLabel);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
