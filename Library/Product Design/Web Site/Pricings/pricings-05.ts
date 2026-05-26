/**
 * @file pricings-05.ts
 * @description Schwarzgewalt Pricings-05 — light bg, 3 flush cards (no gap), middle highlighted with top stroke, price+/month, outline-dark vs primary buttons
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings05(rootFrameId: string): string {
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
    section.name = "pricings-05";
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
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Pricing Plans";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const cardsRow = figma.createFrame();
    cardsRow.name = "cards";
    cardsRow.layoutMode = "HORIZONTAL";
    cardsRow.primaryAxisSizingMode = "AUTO";
    cardsRow.counterAxisSizingMode = "AUTO";
    cardsRow.counterAxisAlignItems = "CENTER";
    cardsRow.itemSpacing = ResolveTokenValue("spacing/space/none", 0);
    await BindToken(cardsRow, "itemSpacing", "spacing/space/none");
    cardsRow.fills = [];
    section.appendChild(cardsRow);
    cardsRow.layoutSizingHorizontal = "FILL";
    const plans = [
      { name: "Basic", price: "\\$19", highlight: false },
      { name: "Standard", price: "\\$49", highlight: true },
      { name: "OEM", price: "\\$99", highlight: false }
    ];
    for (let i = 0; i < plans.length; i++) {
      const p = plans[i];
      const card = figma.createFrame();
      card.name = "Card";
      cardsRow.appendChild(card);
      card.layoutSizingHorizontal = "FILL";
      const title = figma.createText();
      title.name = "title";
      title.fontName = { family: "Inter", style: "Regular" };
      title.characters = p.name;
      await ApplyTextStyle(title, "H4 Headline");
      title.textAlignHorizontal = "CENTER";
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(title);
      const priceRow = figma.createFrame();
      priceRow.name = "price-row";
      priceRow.layoutMode = "HORIZONTAL";
      priceRow.primaryAxisSizingMode = "AUTO";
      priceRow.counterAxisSizingMode = "AUTO";
      priceRow.primaryAxisAlignItems = "CENTER";
      priceRow.counterAxisAlignItems = "BASELINE";
      priceRow.itemSpacing = 4;
      priceRow.fills = [];
      card.appendChild(priceRow);
      const priceText = figma.createText();
      priceText.name = "price";
      priceText.fontName = { family: "Inter", style: "Bold" };
      priceText.characters = p.price;
      await ApplyTextStyle(priceText, "H2 Headline");
      await ApplyFill(priceText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      priceRow.appendChild(priceText);
      const perMonth = figma.createText();
      perMonth.name = "period";
      perMonth.fontName = { family: "Inter", style: "Regular" };
      perMonth.characters = "/month";
      await ApplyTextStyle(perMonth, "B1 Regular");
      await ApplyFill(perMonth, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      priceRow.appendChild(perMonth);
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
        : "Button/Size=md, Appearance=default, Outline=true, State=default";
      card.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.fontName = { family: "Inter", style: "Bold" };
      btnLabel.characters = "Choose Plan";
      btn.appendChild(btnLabel);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
