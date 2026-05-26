/**
 * @file _shared.ts
 * @description Shared product-grid template builder. Filename has no `-N` suffix so it is skipped by the variant-key regex in `Library/Product Design/index.ts`.
 * @category Product Grid (helper)
 * @author Amelia
 * @created 2026-05-08
 */
export function buildProductGrid(rootFrameId: string, name: string, COLS: number, ROWS: number, withTitle: boolean = false, titleText: string = 'Latest Drops', subtitleText: string = ''): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });

    const COLS = ${COLS};
    const ROWS = ${ROWS};
    const products = [
      ['Sports Trainer', '$189.99'],
      ['Linen Shirt', '$89.00'],
      ['Wool Overcoat', '$349.00'],
      ['Leather Tote', '$229.50'],
      ['Cashmere Scarf', '$129.00'],
      ['Suede Loafer', '$199.99'],
      ['Pleated Trouser', '$149.00'],
      ['Cotton Tee', '$49.50'],
      ['Denim Jacket', '$239.00'],
      ['Knit Sweater', '$179.00'],
      ['Pearl Earring', '$95.00'],
      ['Ceramic Mug', '$28.00'],
      ['Linen Tote', '$119.00'],
      ['Studio Pendant', '$269.00'],
      ['Fountain Pen', '$59.00'],
      ['Brass Hook', '$24.00'],
      ['Felt Slipper', '$79.00'],
      ['Ribbed Vase', '$89.00'],
      ['Rattan Chair', '$429.00'],
      ['Linen Throw', '$149.00'],
      ['Glass Decanter', '$129.00'],
      ['Wool Beanie', '$59.00'],
      ['Walnut Tray', '$99.00'],
      ['Silk Pillow', '$169.00'],
    ];

    const section = figma.createFrame();
    section.name = '${name}';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = 'VERTICAL';
    section.clipsContent = false;
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'CENTER';
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 80;
    section.paddingRight = 80;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;

    if (${withTitle}) {
      const header = figma.createFrame();
      header.name = 'header';
      header.layoutMode = 'VERTICAL';
      header.primaryAxisSizingMode = 'AUTO';
      header.counterAxisSizingMode = 'AUTO';
      header.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(header, "itemSpacing", "spacing/space/2");
      header.fills = [];
      section.appendChild(header);
      header.layoutSizingHorizontal = 'FILL';
      header.layoutSizingVertical = 'HUG';

      const title = figma.createText();
      title.name = 'heading';
      title.characters = '${titleText.replace(/'/g, "\\'")}';
      await ApplyTextStyle(title, "H2 Headline");
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      header.appendChild(title);

      ${subtitleText
        ? `const subtitle = figma.createText();
      subtitle.name = 'subtitle';
      subtitle.characters = '${subtitleText.replace(/'/g, "\\'")}';
      await ApplyTextStyle(subtitle, "B1 Regular");
      await ApplyFill(subtitle, "color/neutral/900", { r: 0.18, g: 0.18, b: 0.18 });
      header.appendChild(subtitle);`
        : ''}
    }

    for (let r = 0; r < ROWS; r++) {
      const row = figma.createFrame();
      row.name = 'row-' + (r + 1);
      row.layoutMode = 'HORIZONTAL';
      row.primaryAxisSizingMode = 'AUTO';
      row.counterAxisSizingMode = 'AUTO';
      row.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(row, "itemSpacing", "spacing/space/3");
      row.fills = [];
      row.clipsContent = false;
      section.appendChild(row);
      row.layoutSizingHorizontal = 'FILL';
      row.layoutSizingVertical = 'HUG';

      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const card = figma.createFrame();
        card.name = "Card";
        row.appendChild(card);
        card.layoutSizingHorizontal = 'FILL';
        card.layoutSizingVertical = 'HUG';

        const heading = figma.createText();
        heading.name = 'heading';
        heading.characters = (products[idx % products.length])[0];
        await ApplyTextStyle(heading, "H5 Headline");
        await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        card.appendChild(heading);

        const price = figma.createText();
        price.name = 'eyebrow';
        price.characters = (products[idx % products.length])[1];
        await ApplyTextStyle(price, "B1 Regular");
        await ApplyFill(price, "color/neutral/900", { r: 0.18, g: 0.18, b: 0.18 });
        card.appendChild(price);
      }
    }

    root.appendChild(section);

    await HydrateDesignSystemComponents(section);
    for (const row of section.children) {
      if (row.type !== 'FRAME') continue;
      const rowCards = row.children.filter(n => n.name === 'Card' && n.type === 'INSTANCE');
      if (rowCards.length === 0) continue;
      for (const c of rowCards) {
        try { c.clipsContent = false; } catch (e) {}
        try { c.layoutSizingHorizontal = 'FILL'; } catch (e) {}
        try { c.layoutSizingVertical = 'HUG'; } catch (e) {}
      }
      let maxH = 0;
      for (const c of rowCards) { if (c.height > maxH) maxH = c.height; }
      if (maxH > 0) {
        try { row.counterAxisSizingMode = 'FIXED'; } catch (e) {}
        try { row.resize(row.width, maxH); } catch (e) {}
        for (const c of rowCards) {
          try { c.layoutSizingVertical = 'FIXED'; } catch (e) {}
          try { c.resize(c.width, maxH); } catch (e) {}
        }
      }
    }
    const __out = { id: section.id, name: section.name };
    return JSON.stringify(__out);
  `;
}
