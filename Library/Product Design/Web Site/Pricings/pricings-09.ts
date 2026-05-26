/**
 * @file pricings-09.ts
 * @description Schwarzgewalt Pricings-09 — light bg, 4 gray cards, title+price+button above hr, features below, Advanced filled secondary button
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings09(rootFrameId: string): string {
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
    section.name = "pricings-09";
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
    cardsRow.counterAxisAlignItems = "MIN";
    cardsRow.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(cardsRow, "itemSpacing", "spacing/space/3");
    cardsRow.fills = [];
    section.appendChild(cardsRow);
    cardsRow.layoutSizingHorizontal = "FILL";
    const plans = [
      { name: "Startup", price: "\\$99", btnText: "Buy Now", filled: false },
      { name: "Advanced", price: "\\$399", btnText: "Buy Now", filled: true },
      { name: "Business", price: "\\$999", btnText: "Buy Now", filled: false },
      { name: "Enterprise", price: "Call Us", btnText: "Contact", filled: false }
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
      const price = figma.createText();
      price.name = "price";
      price.fontName = { family: "Inter", style: "Bold" };
      price.characters = p.price;
      await ApplyTextStyle(price, "H4 Headline");
      price.textAlignHorizontal = "CENTER";
      await ApplyFill(price, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(price);
      const btn = figma.createFrame();
      btn.name = p.filled
        ? "Button/Size=md, Appearance=default, Outline=false, State=default"
        : "Button/Size=md, Appearance=default, Outline=true, State=default";
      card.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.fontName = { family: "Inter", style: "Bold" };
      btnLabel.characters = p.btnText;
      btn.appendChild(btnLabel);
      const hr = figma.createFrame();
      hr.name = "Divider/Orientation=horizontal, Appearance=subtle";
      card.appendChild(hr);
      hr.layoutSizingHorizontal = "FILL";
      const featuresList = figma.createFrame();
      featuresList.name = "features";
      featuresList.layoutMode = "VERTICAL";
      featuresList.primaryAxisSizingMode = "AUTO";
      featuresList.counterAxisSizingMode = "AUTO";
      featuresList.counterAxisAlignItems = "CENTER";
      featuresList.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(featuresList, "itemSpacing", "spacing/space/1");
      featuresList.fills = [];
      card.appendChild(featuresList);
      featuresList.layoutSizingHorizontal = "FILL";
      const feats = ["10 hours of support", "40MB of storage", "Subdomain"];
      for (let j = 0; j < feats.length; j++) {
        const item = figma.createText();
        item.name = "feature-" + (j + 1);
        item.fontName = { family: "Inter", style: "Regular" };
        item.characters = feats[j];
        await ApplyTextStyle(item, "B2 Regular");
        item.textAlignHorizontal = "CENTER";
        await ApplyFill(item, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        featuresList.appendChild(item);
      }
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
