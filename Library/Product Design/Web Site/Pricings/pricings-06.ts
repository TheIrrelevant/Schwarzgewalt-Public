/**
 * @file pricings-06.ts
 * @description Schwarzgewalt Pricings-06 — light bg, 3 cards with dark header (title+price) + gray body (icon, subtitle, features, secondary button)
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings06(rootFrameId: string): string {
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
    section.name = "pricings-06";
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
    cardsRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(cardsRow, "itemSpacing", "spacing/space/4");
    cardsRow.fills = [];
    section.appendChild(cardsRow);
    cardsRow.layoutSizingHorizontal = "FILL";
    const plans = [
      { name: "Startup", price: "\\$9.90", subtitle: "For small companies", features: ["10 hours of support", "40MB of storage", "Subdomain"] },
      { name: "Standard", price: "\\$19.90", subtitle: "For medium companies", features: ["10 hours of support", "40MB of storage", "Subdomain"] },
      { name: "Business", price: "\\$29.90", subtitle: "For large companies", features: ["10 hours of support", "40MB of storage", "Subdomain"] }
    ];
    for (let i = 0; i < plans.length; i++) {
      const p = plans[i];
      const card = figma.createFrame();
      card.name = "Card";
      cardsRow.appendChild(card);
      card.layoutSizingHorizontal = "FILL";
      const header = figma.createFrame();
      header.name = "card-header";
      header.layoutMode = "VERTICAL";
      header.primaryAxisSizingMode = "AUTO";
      header.counterAxisSizingMode = "AUTO";
      header.primaryAxisAlignItems = "CENTER";
      header.counterAxisAlignItems = "CENTER";
      header.paddingTop = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(header, "paddingTop", "spacing/space/3");
      header.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(header, "paddingBottom", "spacing/space/3");
      header.paddingLeft = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(header, "paddingLeft", "spacing/space/3");
      header.paddingRight = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(header, "paddingRight", "spacing/space/3");
      header.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(header, "itemSpacing", "spacing/space/1");
      await ApplyFill(header, "color/neutral/900", { r: 0.2, g: 0.2, b: 0.2 });
      card.appendChild(header);
      header.layoutSizingHorizontal = "FILL";
      const title = figma.createText();
      title.name = "title";
      title.fontName = { family: "Inter", style: "Regular" };
      title.characters = p.name;
      await ApplyTextStyle(title, "H4 Headline");
      title.textAlignHorizontal = "CENTER";
      await ApplyFill(title, "color/color-light", { r: 1, g: 1, b: 1 });
      header.appendChild(title);
      const price = figma.createText();
      price.name = "price";
      price.fontName = { family: "Inter", style: "Bold" };
      price.characters = p.price;
      await ApplyTextStyle(price, "H4 Headline");
      price.textAlignHorizontal = "CENTER";
      await ApplyFill(price, "color/color-light", { r: 1, g: 1, b: 1 });
      header.appendChild(price);
      const body = figma.createFrame();
      body.name = "card-body";
      body.layoutMode = "VERTICAL";
      body.primaryAxisSizingMode = "AUTO";
      body.counterAxisSizingMode = "AUTO";
      body.primaryAxisAlignItems = "CENTER";
      body.counterAxisAlignItems = "CENTER";
      body.paddingTop = ResolveTokenValue("spacing/space/5", 40);
      await BindToken(body, "paddingTop", "spacing/space/5");
      body.paddingBottom = ResolveTokenValue("spacing/space/5", 40);
      await BindToken(body, "paddingBottom", "spacing/space/5");
      body.paddingLeft = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(body, "paddingLeft", "spacing/space/4");
      body.paddingRight = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(body, "paddingRight", "spacing/space/4");
      body.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(body, "itemSpacing", "spacing/space/2");
      await ApplyFill(body, "color/neutral/50", { r: 0.95, g: 0.95, b: 0.95 });
      card.appendChild(body);
      body.layoutSizingHorizontal = "FILL";
      const icon = await CreateIconInstance("circle-check");
      icon.name = "Icon/circle-check";
      icon.resize(48, 48);
      body.appendChild(icon);
      const subtitle = figma.createText();
      subtitle.name = "subtitle";
      subtitle.fontName = { family: "Inter", style: "Bold" };
      subtitle.characters = p.subtitle;
      await ApplyTextStyle(subtitle, "B1 Regular");
      subtitle.textAlignHorizontal = "CENTER";
      await ApplyFill(subtitle, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      body.appendChild(subtitle);
      const featuresList = figma.createFrame();
      featuresList.name = "features";
      featuresList.layoutMode = "VERTICAL";
      featuresList.primaryAxisSizingMode = "AUTO";
      featuresList.counterAxisSizingMode = "AUTO";
      featuresList.counterAxisAlignItems = "CENTER";
      featuresList.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(featuresList, "itemSpacing", "spacing/space/1");
      featuresList.paddingTop = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(featuresList, "paddingTop", "spacing/space/2");
      featuresList.fills = [];
      body.appendChild(featuresList);
      featuresList.layoutSizingHorizontal = "FILL";
      for (let j = 0; j < p.features.length; j++) {
        const item = figma.createText();
        item.name = "feature-" + (j + 1);
        item.fontName = { family: "Inter", style: "Regular" };
        item.characters = p.features[j];
        await ApplyTextStyle(item, "B2 Regular");
        item.textAlignHorizontal = "CENTER";
        await ApplyFill(item, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        featuresList.appendChild(item);
      }
      const btn = figma.createFrame();
      btn.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
      body.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.characters = "Choose Plan";
      btn.appendChild(btnLabel);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
