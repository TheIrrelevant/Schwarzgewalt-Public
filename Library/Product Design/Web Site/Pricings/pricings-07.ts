/**
 * @file pricings-07.ts
 * @description Schwarzgewalt Pricings-07 — light bg, 3 gray cards, title+employee size, big price/month, description, hr, italic features, Subscribe button
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings07(rootFrameId: string): string {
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
    await figma.loadFontAsync({ family: "Inter", style: "Italic" });
    const section = figma.createFrame();
    section.name = "pricings-07";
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
      { name: "Startup", size: "< 10 employees", price: "\\$9.90", desc: "Far far away, behind the word mountains, far from the countries.", features: ["Unlimited calls", "Free hosting", "40MB of storage"] },
      { name: "Agency", size: "10-100 employees", price: "\\$19.90", desc: "And if she hasn't been rewritten, then they are still using her.", features: ["Unlimited calls", "Free hosting", "40MB of storage"] },
      { name: "Business", size: ">100 employees", price: "\\$99.90", desc: "Separated they live in Bookmarksgrove right at the coast of the Semantics.", features: ["Unlimited calls", "Free hosting", "40MB of storage"] }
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
      await ApplyTextStyle(title, "H5 Headline");
      title.textAlignHorizontal = "CENTER";
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(title);
      const sizeText = figma.createText();
      sizeText.name = "size";
      sizeText.fontName = { family: "Inter", style: "Regular" };
      sizeText.characters = p.size;
      await ApplyTextStyle(sizeText, "B1 Regular");
      sizeText.textAlignHorizontal = "CENTER";
      await ApplyFill(sizeText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(sizeText);
      const priceRow = figma.createFrame();
      priceRow.name = "price-row";
      priceRow.layoutMode = "HORIZONTAL";
      priceRow.primaryAxisSizingMode = "AUTO";
      priceRow.counterAxisSizingMode = "AUTO";
      priceRow.primaryAxisAlignItems = "CENTER";
      priceRow.counterAxisAlignItems = "BASELINE";
      priceRow.itemSpacing = 4;
      priceRow.paddingTop = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(priceRow, "paddingTop", "spacing/space/3");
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
      perMonth.characters = "/ month";
      await ApplyTextStyle(perMonth, "B1 Regular");
      await ApplyFill(perMonth, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      priceRow.appendChild(perMonth);
      const desc = figma.createText();
      desc.name = "description";
      desc.fontName = { family: "Inter", style: "Regular" };
      desc.characters = p.desc;
      await ApplyTextStyle(desc, "B2 Regular");
      desc.textAlignHorizontal = "CENTER";
      desc.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(desc, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      card.appendChild(desc);
      desc.layoutSizingHorizontal = "FILL";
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
      for (let j = 0; j < p.features.length; j++) {
        const item = figma.createText();
        item.name = "feature-" + (j + 1);
        item.fontName = { family: "Inter", style: "Italic" };
        item.characters = p.features[j];
        await ApplyTextStyle(item, "B2 Regular");
        item.textAlignHorizontal = "CENTER";
        await ApplyFill(item, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        featuresList.appendChild(item);
      }
      const btn = figma.createFrame();
      btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
      card.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.characters = "Subscribe";
      btn.appendChild(btnLabel);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
