/**
 * @file filter-bar-01.ts
 * @description Schwarzgewalt Filter Bar-01 -- inline dropdown triggers with chevron, two filters in a row
 * @category Filter Bar
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI application/filters/1.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildFilterBar01(rootFrameId: string): string {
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

    async function styleIcon(icon, sizeToken, colorToken, strokeToken) {
      const px = ResolveTokenValue(sizeToken, 24);
      icon.resize(px, px);
      try { await BindToken(icon, "width", sizeToken); } catch (e) { /* skip */ }
      try { await BindToken(icon, "height", sizeToken); } catch (e) { /* skip */ }
      const vectors = icon.findAll(function (n) { return 'strokes' in n && Array.isArray(n.strokes) && n.strokes.length > 0; });
      for (const v of vectors) {
        try { await BindStrokeColor(v, colorToken); } catch (e) { /* skip */ }
        if (strokeToken) {
          v.strokeWeight = ResolveTokenValue(strokeToken, 2);
          try { await BindToken(v, "strokeWeight", strokeToken); } catch (e) { /* skip */ }
        }
      }
    }

    const section = figma.createFrame();
    section.name = 'filter-bar-01';
    section.clipsContent = false;
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = 'HORIZONTAL';
    section.primaryAxisSizingMode = 'FIXED';
    section.counterAxisSizingMode = 'AUTO';
    section.primaryAxisAlignItems = 'MIN';
    section.counterAxisAlignItems = 'CENTER';
    section.paddingTop = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "paddingTop", "spacing/space/3");
    section.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "paddingBottom", "spacing/space/3");
    // outer pad = (1440 - max-w-md=448) / 2
    section.paddingLeft = 496;
    section.paddingRight = 496;
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    root.appendChild(section);

    const row = figma.createFrame();
    row.name = 'row';
    row.clipsContent = false;
    row.layoutMode = 'HORIZONTAL';
    row.primaryAxisSizingMode = 'AUTO';
    row.counterAxisSizingMode = 'AUTO';
    row.counterAxisAlignItems = 'CENTER';
    row.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(row, "itemSpacing", "spacing/space/3");
    row.fills = [];
    section.appendChild(row);
    row.layoutSizingHorizontal = 'FILL';
    row.layoutSizingVertical = 'HUG';

    const filters = ['Availability', 'Price'];
    for (let i = 0; i < filters.length; i++) {
      const trigger = figma.createFrame();
      trigger.name = 'filter-trigger-' + (i + 1);
      trigger.clipsContent = false;
      trigger.layoutMode = 'HORIZONTAL';
      trigger.primaryAxisSizingMode = 'AUTO';
      trigger.counterAxisSizingMode = 'AUTO';
      trigger.counterAxisAlignItems = 'CENTER';
      trigger.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(trigger, "itemSpacing", "spacing/space/1");
      trigger.paddingBottom = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(trigger, "paddingBottom", "spacing/space/1");
      trigger.strokes = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
      trigger.strokeWeight = ResolveTokenValue("border/width/thin", 1);
      trigger.strokeBottomWeight = ResolveTokenValue("border/width/thin", 1);
      trigger.strokeTopWeight = 0;
      trigger.strokeLeftWeight = 0;
      trigger.strokeRightWeight = 0;
      await BindStrokeColor(trigger, "color/utility/outline");
      trigger.fills = [];
      row.appendChild(trigger);

      const label = figma.createText();
      label.name = 'filter-label';
      label.characters = filters[i];
      await ApplyTextStyle(label, "Button Medium");
      await ApplyFill(label, "color/neutral/900", { r: 0.25, g: 0.25, b: 0.25 });
      trigger.appendChild(label);

      try {
        const chevron = await CreateIconInstance("chevron-down");
        chevron.name = 'chevron';
        trigger.appendChild(chevron);
        await styleIcon(chevron, "sizing/size/xs", "color/neutral/900", "border/width/medium");
      } catch (e) { /* icon missing -- skip */ }
    }

    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
