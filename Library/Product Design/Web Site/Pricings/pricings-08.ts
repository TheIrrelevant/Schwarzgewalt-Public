/**
 * @file pricings-08.ts
 * @description Schwarzgewalt Pricings-08 — light bg, no cards, 3 columns with icon, bold title, italic price, features, Choose Plan button
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings08(rootFrameId: string): string {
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
    section.name = "pricings-08";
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
    const cols = figma.createFrame();
    cols.name = "columns";
    cols.layoutMode = "HORIZONTAL";
    cols.primaryAxisSizingMode = "AUTO";
    cols.counterAxisSizingMode = "AUTO";
    cols.counterAxisAlignItems = "MIN";
    cols.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(cols, "itemSpacing", "spacing/space/6");
    cols.fills = [];
    section.appendChild(cols);
    cols.layoutSizingHorizontal = "FILL";
    const plans = [
      { name: "Startup", price: "\\$9 / month", features: ["10 hours of support", "40MB of storage", "Subdomain"] },
      { name: "Advanced", price: "\\$19 / month", features: ["10 hours of support", "40MB of storage", "Subdomain"] },
      { name: "Business", price: "\\$29 / month", features: ["10 hours of support", "40MB of storage", "Subdomain"] }
    ];
    for (let i = 0; i < plans.length; i++) {
      const p = plans[i];
      const col = figma.createFrame();
      col.name = "col-" + (i + 1);
      col.layoutMode = "VERTICAL";
      col.primaryAxisSizingMode = "AUTO";
      col.counterAxisSizingMode = "AUTO";
      col.primaryAxisAlignItems = "CENTER";
      col.counterAxisAlignItems = "CENTER";
      col.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(col, "itemSpacing", "spacing/space/2");
      col.fills = [];
      cols.appendChild(col);
      col.layoutSizingHorizontal = "FILL";
      const icon = await CreateIconInstance("circle-check");
      icon.name = "Icon/circle-check";
      icon.resize(60, 60);
      col.appendChild(icon);
      const title = figma.createText();
      title.name = "title";
      title.fontName = { family: "Inter", style: "Bold" };
      title.characters = p.name;
      await ApplyTextStyle(title, "H4 Headline");
      title.textAlignHorizontal = "CENTER";
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      col.appendChild(title);
      const price = figma.createText();
      price.name = "price";
      price.fontName = { family: "Inter", style: "Italic" };
      price.characters = p.price;
      await ApplyTextStyle(price, "H5 Headline");
      price.textAlignHorizontal = "CENTER";
      await ApplyFill(price, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      col.appendChild(price);
      const featuresList = figma.createFrame();
      featuresList.name = "features";
      featuresList.layoutMode = "VERTICAL";
      featuresList.primaryAxisSizingMode = "AUTO";
      featuresList.counterAxisSizingMode = "AUTO";
      featuresList.counterAxisAlignItems = "CENTER";
      featuresList.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(featuresList, "itemSpacing", "spacing/space/1");
      featuresList.paddingTop = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(featuresList, "paddingTop", "spacing/space/3");
      featuresList.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(featuresList, "paddingBottom", "spacing/space/3");
      featuresList.fills = [];
      col.appendChild(featuresList);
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
      btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
      col.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.characters = "Choose Plan";
      btn.appendChild(btnLabel);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
