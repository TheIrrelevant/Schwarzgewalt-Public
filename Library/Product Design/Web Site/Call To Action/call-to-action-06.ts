/**
 * @file call-to-action-06.ts
 * @description Schwarzgewalt CTA-06 — centered follow-us text + social media icons row
 * @category Call To Action
 * @author Amelia
 * @created 2026-05-03
 */
export function buildCallToAction06(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    async function styleIcon(icon, sizeToken, colorToken, strokeToken) {
      const px = ResolveTokenValue(sizeToken, 24);
      icon.resize(px, px);
      try { await BindToken(icon, "width", sizeToken); } catch (e) {}
      try { await BindToken(icon, "height", sizeToken); } catch (e) {}
      const vectors = icon.findAll(function (n) { return 'strokes' in n && Array.isArray(n.strokes) && n.strokes.length > 0; });
      for (const v of vectors) {
        try { await BindStrokeColor(v, colorToken); } catch (e) {}
        if (strokeToken) {
          v.strokeWeight = ResolveTokenValue(strokeToken, 2);
          try { await BindToken(v, "strokeWeight", strokeToken); } catch (e) {}
        }
      }
    }
    const section = figma.createFrame();
    section.name = "call-to-action-06";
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
    section.paddingLeft = 400;
    section.paddingRight = 400;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const lead = figma.createText();
    lead.name = "description";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "Follow us and ask more on:";
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    lead.textAlignHorizontal = "CENTER";
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const iconsRow = figma.createFrame();
    iconsRow.name = "social-icons";
    iconsRow.layoutMode = "HORIZONTAL";
    iconsRow.primaryAxisSizingMode = "AUTO";
    iconsRow.counterAxisSizingMode = "AUTO";
    iconsRow.primaryAxisAlignItems = "CENTER";
    iconsRow.counterAxisAlignItems = "CENTER";
    iconsRow.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(iconsRow, "itemSpacing", "spacing/space/3");
    iconsRow.fills = [];
    section.appendChild(iconsRow);
    iconsRow.layoutSizingVertical = "HUG";
    const socials = ["facebook", "twitter", "instagram", "youtube", "linkedin"];
    for (const name of socials) {
      const icon = await CreateIconInstance(name);
      icon.name = \`Icon/\${name}\`;
      await styleIcon(icon, "icon/size/md", "color/utility/foreground", "icon/stroke/medium");
      iconsRow.appendChild(icon);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
