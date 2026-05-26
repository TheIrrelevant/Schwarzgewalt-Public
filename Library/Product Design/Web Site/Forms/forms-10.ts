/**
 * @file forms-10.ts
 * @description Schwarzgewalt Forms-10 — centered company name, subtitle, inline email + submit, social icons
 * @category Forms
 * @author Amelia
 * @created 2026-05-04
 */
export function buildForms10(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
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
    section.name = "forms-10";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO"; section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER"; section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10"); section.paddingBottom = ResolveTokenValue("spacing/space/10", 80); await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 300; section.paddingRight = 300;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const heading = figma.createText(); heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" }; heading.characters = "Company Name";
    await ApplyTextStyle(heading, "H2 Headline"); heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const subtitle = figma.createText(); subtitle.name = "subtitle";
    subtitle.fontName = { family: "Inter", style: "Regular" };
    subtitle.characters = "When she reached the first hills of the Italic Mountains, she had a last view back on the skyline of her hometown.";
    await ApplyTextStyle(subtitle, "B1 Regular"); subtitle.lineHeight = { value: 28, unit: "PIXELS" };
    subtitle.textAlignHorizontal = "CENTER";
    await ApplyFill(subtitle, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    section.appendChild(subtitle); subtitle.layoutSizingHorizontal = "FILL";
    const inputRow = figma.createFrame(); inputRow.name = "input-row";
    inputRow.layoutMode = "HORIZONTAL"; inputRow.primaryAxisSizingMode = "AUTO";
    inputRow.counterAxisSizingMode = "AUTO"; inputRow.itemSpacing = ResolveTokenValue("spacing/space/none", 0); await BindToken(inputRow, "itemSpacing", "spacing/space/none"); inputRow.fills = [];
    section.appendChild(inputRow); inputRow.layoutSizingHorizontal = "FILL";
    const input = figma.createFrame(); input.name = "TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false";
    inputRow.appendChild(input); input.layoutSizingHorizontal = "FILL";
    const placeholder = figma.createText(); placeholder.name = "placeholder";
 placeholder.characters = "Enter your email address";
    input.appendChild(placeholder);
    const btn = figma.createFrame(); btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    inputRow.appendChild(btn);
    const btnLabel = figma.createText(); btnLabel.name = "label";
 btnLabel.characters = "Submit";
    btn.appendChild(btnLabel);
    const socialRow = figma.createFrame(); socialRow.name = "social-icons";
    socialRow.layoutMode = "HORIZONTAL"; socialRow.primaryAxisSizingMode = "AUTO";
    socialRow.counterAxisSizingMode = "AUTO";
    socialRow.primaryAxisAlignItems = "CENTER"; socialRow.counterAxisAlignItems = "CENTER";
    socialRow.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(socialRow, "itemSpacing", "spacing/space/3"); socialRow.fills = [];
    section.appendChild(socialRow);
    const socialNames = ["twitter", "instagram", "facebook", "linkedin", "youtube"];
    for (const sn of socialNames) {
      const si = await CreateIconInstance(sn);
      si.name = \`Icon/\${sn}\`;
      await styleIcon(si, "icon/size/md", "color/utility/foreground", "icon/stroke/medium");
      socialRow.appendChild(si);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
