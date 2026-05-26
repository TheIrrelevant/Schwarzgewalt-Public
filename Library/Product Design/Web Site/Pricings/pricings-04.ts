/**
 * @file pricings-04.ts
 * @description Schwarzgewalt Pricings-04 — light bg, 3 gray cards, hr dividers, right-aligned italic features, Choose Plan buttons
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings04(rootFrameId: string): string {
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
    section.name = "pricings-04";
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
      { name: "Startup", price: "\\$9.90", desc: "Far far away, behind the word mountains, far from the countries.", features: ["Unlimited calls", "Free hosting", "40MB of storage"] },
      { name: "Standard", price: "\\$29.90", desc: "The copy warned the Blind Text, that it would have been rewritten", features: ["Unlimited calls", "Free hosting", "1GB of storage", "10 hours of support", "Custom domain"] },
      { name: "Professional", price: "\\$59.90", desc: "The headline of Alphabet Village and the subline of her own road.", features: ["Unlimited calls", "Free hosting", "1GB of storage", "20 hours of support", "Custom domain", "Analytics and SEO"] }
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
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(title);
      title.layoutSizingHorizontal = "FILL";
      const hr1 = figma.createFrame();
      hr1.name = "Divider/Orientation=horizontal, Appearance=subtle";
      card.appendChild(hr1);
      hr1.layoutSizingHorizontal = "FILL";
      const price = figma.createText();
      price.name = "price";
      price.fontName = { family: "Inter", style: "Bold" };
      price.characters = p.price;
      await ApplyTextStyle(price, "H4 Headline");
      await ApplyFill(price, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(price);
      price.layoutSizingHorizontal = "FILL";
      const desc = figma.createText();
      desc.name = "description";
      desc.fontName = { family: "Inter", style: "Regular" };
      desc.characters = p.desc;
      await ApplyTextStyle(desc, "B1 Regular");
      desc.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(desc, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      card.appendChild(desc);
      desc.layoutSizingHorizontal = "FILL";
      const hr2 = figma.createFrame();
      hr2.name = "Divider/Orientation=horizontal, Appearance=subtle";
      card.appendChild(hr2);
      hr2.layoutSizingHorizontal = "FILL";
      const featuresList = figma.createFrame();
      featuresList.name = "features";
      featuresList.layoutMode = "VERTICAL";
      featuresList.primaryAxisSizingMode = "AUTO";
      featuresList.counterAxisSizingMode = "AUTO";
      featuresList.counterAxisAlignItems = "MAX";
      featuresList.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(featuresList, "itemSpacing", "spacing/space/2");
      featuresList.fills = [];
      card.appendChild(featuresList);
      featuresList.layoutSizingHorizontal = "FILL";
      for (let j = 0; j < p.features.length; j++) {
        const item = figma.createText();
        item.name = "feature-" + (j + 1);
        item.fontName = { family: "Inter", style: "Italic" };
        item.characters = p.features[j];
        await ApplyTextStyle(item, "B2 Regular");
        item.textAlignHorizontal = "RIGHT";
        await ApplyFill(item, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        featuresList.appendChild(item);
      }
      const btn = figma.createFrame();
      btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
      card.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.characters = "Choose Plan";
      btn.appendChild(btnLabel);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
