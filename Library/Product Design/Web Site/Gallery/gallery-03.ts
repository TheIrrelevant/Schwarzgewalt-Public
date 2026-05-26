/**
 * @file gallery-03.ts
 * @description Schwarzgewalt Gallery-03 -- three-column gallery row
 * @category Gallery
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI application/grids + marketing/cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
export function buildGallery03(rootFrameId: string): string {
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

    const section = figma.createFrame();
    section.name = 'gallery-03';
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
    section.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "itemSpacing", "spacing/space/3");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;

    const COLS = 3;
    const ROWS = 1;
    const labels = ['Studio Visit', 'Field Notes', 'Atelier Three', 'Workshop Four', 'Project Five', 'Series Six', 'Edition Seven', 'Volume Eight'];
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
        heading.characters = labels[idx] || ('Item ' + (idx + 1));
        await ApplyTextStyle(heading, "H5 Headline");
        await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        card.appendChild(heading);

        const desc = figma.createText();
        desc.name = 'description';
        desc.characters = 'Lorem ipsum dolor sit amet, consectetur adipisicing elit.';
        await ApplyTextStyle(desc, "B2 Regular");
        await ApplyFill(desc, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
        card.appendChild(desc);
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
