/**
 * @file pricings-10.ts
 * @description Schwarzgewalt Pricings-10 — comparison table layout, 4 plans (Hobby/Professional/Business/Enterprise) header + 7 feature rows with checkmarks
 * @category Pricings
 * @author Amelia
 * @created 2026-05-04
 */
export function buildPricings10(rootFrameId: string): string {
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
    section.name = "pricings-10";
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
    const table = figma.createFrame();
    table.name = "table";
    table.layoutMode = "VERTICAL";
    table.primaryAxisSizingMode = "AUTO";
    table.counterAxisSizingMode = "AUTO";
    table.itemSpacing = ResolveTokenValue("spacing/space/none", 0);
    await BindToken(table, "itemSpacing", "spacing/space/none");
    table.fills = [];
    section.appendChild(table);
    table.layoutSizingHorizontal = "FILL";
    const headerRow = figma.createFrame();
    headerRow.name = "header-row";
    headerRow.layoutMode = "HORIZONTAL";
    headerRow.primaryAxisSizingMode = "AUTO";
    headerRow.counterAxisSizingMode = "AUTO";
    headerRow.itemSpacing = ResolveTokenValue("spacing/space/none", 0);
    await BindToken(headerRow, "itemSpacing", "spacing/space/none");
    headerRow.fills = [];
    table.appendChild(headerRow);
    headerRow.layoutSizingHorizontal = "FILL";
    const emptyCell = figma.createFrame();
    emptyCell.name = "label-col";
    emptyCell.layoutMode = "VERTICAL";
    emptyCell.primaryAxisSizingMode = "AUTO";
    emptyCell.counterAxisSizingMode = "AUTO";
    emptyCell.paddingTop = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(emptyCell, "paddingTop", "spacing/space/3");
    emptyCell.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(emptyCell, "paddingBottom", "spacing/space/3");
    emptyCell.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(emptyCell, "paddingLeft", "spacing/space/2");
    emptyCell.paddingRight = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(emptyCell, "paddingRight", "spacing/space/2");
    emptyCell.fills = [];
    headerRow.appendChild(emptyCell);
    emptyCell.layoutSizingHorizontal = "FILL";
    const plans = [
      { name: "Hobby", price: "\\$99", primary: false, btnText: "Buy Now" },
      { name: "Professional", price: "\\$399", primary: false, btnText: "Buy Now" },
      { name: "Business", price: "\\$899", primary: true, btnText: "Buy Now" },
      { name: "Enterprise", price: "Call us", primary: false, btnText: "Contact" }
    ];
    for (let i = 0; i < plans.length; i++) {
      const p = plans[i];
      const cell = figma.createFrame();
      cell.name = "plan-" + (i + 1);
      cell.layoutMode = "VERTICAL";
      cell.primaryAxisSizingMode = "AUTO";
      cell.counterAxisSizingMode = "AUTO";
      cell.primaryAxisAlignItems = "CENTER";
      cell.counterAxisAlignItems = "CENTER";
      cell.paddingTop = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(cell, "paddingTop", "spacing/space/3");
      cell.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(cell, "paddingBottom", "spacing/space/3");
      cell.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(cell, "paddingLeft", "spacing/space/2");
      cell.paddingRight = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(cell, "paddingRight", "spacing/space/2");
      cell.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(cell, "itemSpacing", "spacing/space/1");
      cell.fills = [];
      headerRow.appendChild(cell);
      cell.layoutSizingHorizontal = "FILL";
      const title = figma.createText();
      title.name = "title";
      title.fontName = { family: "Inter", style: "Regular" };
      title.characters = p.name;
      await ApplyTextStyle(title, "H4 Headline");
      title.textAlignHorizontal = "CENTER";
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      cell.appendChild(title);
      const price = figma.createText();
      price.name = "price";
      price.fontName = { family: "Inter", style: "Regular" };
      price.characters = p.price;
      await ApplyTextStyle(price, "B1 Regular");
      price.textAlignHorizontal = "CENTER";
      await ApplyFill(price, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      cell.appendChild(price);
      const btn = figma.createFrame();
      btn.name = p.primary
        ? "Button/Size=md, Appearance=primary, Outline=false, State=default"
        : "Button/Size=md, Appearance=primary, Outline=true, State=default";
      cell.appendChild(btn);
      const btnLabel = figma.createText();
      btnLabel.name = "label";
      btnLabel.fontName = { family: "Inter", style: "Bold" };
      btnLabel.characters = p.btnText;
      btn.appendChild(btnLabel);
    }
    const features = [
      { label: "Support", vals: ["3 months", "6 months", "12 months", "Custom"] },
      { label: "Full source code", vals: ["\\u2713", "\\u2713", "\\u2713", "\\u2713"] },
      { label: "SaaS / Subscription", vals: ["\\u2713", "\\u2713", "\\u2713", "\\u2713"] },
      { label: "Intranet", vals: ["", "\\u2713", "\\u2713", "\\u2713"] },
      { label: "Downloadable Software", vals: ["", "", "\\u2713", "\\u2713"] },
      { label: "Redistribute", vals: ["", "", "", "\\u2713"] },
      { label: "Custom code", vals: ["", "", "", "\\u2713"] }
    ];
    for (let r = 0; r < features.length; r++) {
      const f = features[r];
      const row = figma.createFrame();
      row.name = "row-" + (r + 1);
      row.layoutMode = "HORIZONTAL";
      row.primaryAxisSizingMode = "AUTO";
      row.counterAxisSizingMode = "AUTO";
      row.counterAxisAlignItems = "CENTER";
      row.itemSpacing = ResolveTokenValue("spacing/space/none", 0);
      await BindToken(row, "itemSpacing", "spacing/space/none");
      row.fills = r % 2 === 0 ? [{ type: "SOLID", color: { r: 0.97, g: 0.97, b: 0.97 } }] : [];
      table.appendChild(row);
      row.layoutSizingHorizontal = "FILL";
      row.strokes = [{ type: "SOLID", color: { r: 0.9, g: 0.9, b: 0.9 } }];
      await BindStrokeColor(row, "color/neutral/100");
      row.strokeTopWeight = 1;
      row.strokeBottomWeight = 0;
      row.strokeLeftWeight = 0;
      row.strokeRightWeight = 0;
      const labelCell = figma.createFrame();
      labelCell.name = "label";
      labelCell.layoutMode = "HORIZONTAL";
      labelCell.primaryAxisSizingMode = "AUTO";
      labelCell.counterAxisSizingMode = "AUTO";
      labelCell.counterAxisAlignItems = "CENTER";
      labelCell.paddingTop = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(labelCell, "paddingTop", "spacing/space/2");
      labelCell.paddingBottom = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(labelCell, "paddingBottom", "spacing/space/2");
      labelCell.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(labelCell, "paddingLeft", "spacing/space/2");
      labelCell.paddingRight = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(labelCell, "paddingRight", "spacing/space/2");
      labelCell.fills = [];
      row.appendChild(labelCell);
      labelCell.layoutSizingHorizontal = "FILL";
      const labelText = figma.createText();
      labelText.name = "text";
      labelText.fontName = { family: "Inter", style: "Bold" };
      labelText.characters = f.label;
      await ApplyTextStyle(labelText, "B2 Regular");
      await ApplyFill(labelText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      labelCell.appendChild(labelText);
      for (let c = 0; c < 4; c++) {
        const valCell = figma.createFrame();
        valCell.name = "val-" + (c + 1);
        valCell.layoutMode = "HORIZONTAL";
        valCell.primaryAxisSizingMode = "AUTO";
        valCell.counterAxisSizingMode = "AUTO";
        valCell.primaryAxisAlignItems = "CENTER";
        valCell.counterAxisAlignItems = "CENTER";
        valCell.paddingTop = ResolveTokenValue("spacing/space/2", 16);
        await BindToken(valCell, "paddingTop", "spacing/space/2");
        valCell.paddingBottom = ResolveTokenValue("spacing/space/2", 16);
        await BindToken(valCell, "paddingBottom", "spacing/space/2");
        valCell.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
        await BindToken(valCell, "paddingLeft", "spacing/space/2");
        valCell.paddingRight = ResolveTokenValue("spacing/space/2", 16);
        await BindToken(valCell, "paddingRight", "spacing/space/2");
        valCell.fills = [];
        row.appendChild(valCell);
        valCell.layoutSizingHorizontal = "FILL";
        const valText = figma.createText();
        valText.name = "text";
        valText.fontName = { family: "Inter", style: "Regular" };
        valText.characters = f.vals[c] || "—";
        await ApplyTextStyle(valText, "B2 Regular");
        valText.textAlignHorizontal = "CENTER";
        await ApplyFill(valText, f.vals[c] ? "color/color-dark" : "color/neutral/300", f.vals[c] ? { r: 0.13, g: 0.13, b: 0.13 } : { r: 0.75, g: 0.75, b: 0.75 });
        valCell.appendChild(valText);
      }
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
