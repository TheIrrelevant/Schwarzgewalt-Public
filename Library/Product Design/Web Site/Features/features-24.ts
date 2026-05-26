/**
 * @file features-24.ts
 * @description Schwarzgewalt Features-24 — Title left + icon grid right (3+2)
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures24(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-24: Title left + icon grid right (3+2)
    const section = figma.createFrame();
    section.name = 'features-24';
    section.layoutMode = 'HORIZONTAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'MIN';
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    section.fills = [];
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Learn more about the Schwarzgewalt Design Blocks you love';
    await ApplyTextStyle(heading, "H4 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    section.appendChild(heading);
    heading.layoutSizingHorizontal = 'FILL';
    // Icon grid
    const grid = figma.createFrame();
    grid.name = 'icon-grid';
    grid.layoutMode = 'VERTICAL';
    grid.primaryAxisSizingMode = 'AUTO';
    grid.counterAxisSizingMode = 'AUTO';
    grid.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(grid, "itemSpacing", "spacing/space/4");
    grid.fills = [];
    section.appendChild(grid);
    grid.layoutSizingHorizontal = 'FILL';
    grid.layoutSizingVertical = 'HUG';
    const rows = [
      ['One', 'Two', 'Three'],
      ['Four', 'Five'],
    ];
    for (const rowItems of rows) {
      const row = figma.createFrame();
      row.name = 'row';
      row.layoutMode = 'HORIZONTAL';
      row.primaryAxisSizingMode = 'AUTO';
      row.counterAxisSizingMode = 'AUTO';
      row.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(row, "itemSpacing", "spacing/space/4");
      row.fills = [];
      grid.appendChild(row);
      row.layoutSizingHorizontal = 'FILL';
      row.layoutSizingVertical = 'HUG';
      for (const name of rowItems) {
        const col = figma.createFrame();
        col.name = name;
        col.layoutMode = 'VERTICAL';
        col.primaryAxisSizingMode = 'AUTO';
        col.counterAxisSizingMode = 'AUTO';
        col.primaryAxisAlignItems = 'CENTER';
        col.counterAxisAlignItems = 'CENTER';
        col.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
        await BindToken(col, "itemSpacing", "spacing/space/1");
        col.fills = [];
        row.appendChild(col);
        col.layoutSizingHorizontal = 'FILL';
        col.layoutSizingVertical = 'HUG';
        const icon = await CreateIconInstance("sparkles");
        icon.name = "Icon/sparkles";
        icon.resize(48, 48);
        col.appendChild(icon);
        const linkFrame = figma.createFrame();
        linkFrame.name = "Link/Appearance=default, State=default";
        col.appendChild(linkFrame);
        linkFrame.layoutSizingVertical = 'HUG';
        const linkText = figma.createText();
        linkText.name = 'label';
        linkText.characters = name + ' \\u2192';
        await ApplyTextStyle(linkText, "B2 Regular");
        await ApplyFill(linkText, "color/primary/500", { r: 0.0, g: 0.48, b: 1.0 });
        linkFrame.appendChild(linkText);
      }
    }
    return { id: section.id, name: section.name };
  `;
}
