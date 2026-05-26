/**
 * @file pricings-03.ts
 * @description Schwarzgewalt Pricings-03 — dark bg, white heading, 3 cards with big price, dark/secondary buttons
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings03(rootFrameId: string): string {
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
    section.name = "pricings-03";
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
    await ApplyFill(heading, "color/color-light", { r: 1, g: 1, b: 1 });
    section.appendChild(heading);
    const cardsRow = figma.createFrame();
    cardsRow.name = "cards";
    cardsRow.layoutMode = "HORIZONTAL";
    cardsRow.primaryAxisSizingMode = "AUTO";
    cardsRow.counterAxisSizingMode = "AUTO";
    cardsRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(cardsRow, "itemSpacing", "spacing/space/4");
    cardsRow.fills = [];
    section.appendChild(cardsRow);
    cardsRow.layoutSizingHorizontal = "FILL";
    const plans = [
      { name: "Hobby", price: "\\$99", desc: "Far far away, behind the word mountains, far from the countries Vokalia.", dark: true },
      { name: "Advanced", price: "\\$299", desc: "Separated they live in Bookmarksgrove right at the coast, a large language ocean.", dark: false },
      { name: "Business", price: "\\$799", desc: "Even the all-powerful Pointing has no control about the blind texts it is an almost life.", dark: true }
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
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(title);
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
      const price = figma.createText();
      price.name = "price";
      price.fontName = { family: "Inter", style: "Bold" };
      price.characters = p.price;
      await ApplyTextStyle(price, "H2 Headline");
      price.textAlignHorizontal = "CENTER";
      await ApplyFill(price, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      card.appendChild(price);
      const btn = figma.createFrame();
      btn.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
      card.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.fontName = { family: "Inter", style: "Bold" };
      btnLabel.characters = "Buy Now";
      btn.appendChild(btnLabel);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
