/**
 * @file contents-27.ts
 * @description Schwarzgewalt Contents-27 — left h1+lead+button+social icons + right half image
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents27(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    const section = figma.createFrame();
    section.name = "contents-27";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.counterAxisAlignItems = "CENTER";
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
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
    const textCol = figma.createFrame();
    textCol.name = "text-content";
    textCol.layoutMode = "VERTICAL";
    textCol.primaryAxisSizingMode = "AUTO";
    textCol.counterAxisSizingMode = "FIXED";
    textCol.primaryAxisAlignItems = "CENTER";
    textCol.counterAxisAlignItems = "CENTER";
    textCol.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(textCol, "paddingTop", "spacing/space/10");
    textCol.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(textCol, "paddingBottom", "spacing/space/10");
    textCol.paddingLeft = 150;
    textCol.paddingRight = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(textCol, "paddingRight", "spacing/space/6");
    textCol.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(textCol, "itemSpacing", "spacing/space/2");
    textCol.fills = [];
    section.appendChild(textCol);
    textCol.layoutSizingHorizontal = "FILL";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    textCol.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.textAlignHorizontal = "CENTER";
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.";
    textCol.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=default, Outline=false, State=default";
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Button";
    btn.appendChild(btnLabel);
    textCol.appendChild(btn);
    const followText = figma.createText();
    followText.name = "caption";
    followText.fontName = { family: "Inter", style: "Regular" };
    followText.characters = "Follow us on";
    await ApplyTextStyle(followText, "B3 Regular");
    await ApplyFill(followText, "color/neutral/500", { r: 0.5, g: 0.5, b: 0.5 });
    followText.textAlignHorizontal = "CENTER";
    textCol.appendChild(followText);
    const socialRow = figma.createFrame();
    socialRow.name = "social-icons";
    socialRow.layoutMode = "HORIZONTAL";
    socialRow.primaryAxisSizingMode = "AUTO";
    socialRow.counterAxisSizingMode = "AUTO";
    socialRow.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(socialRow, "itemSpacing", "spacing/space/2");
    socialRow.fills = [];
    textCol.appendChild(socialRow);
    const socialIconNames = ["twitter", "instagram", "facebook", "linkedin", "youtube"];
    for (const iconName of socialIconNames) {
      const socialIcon = await CreateIconInstance(iconName);
      socialIcon.name = \`Icon/\${iconName}\`;
      await styleIcon(socialIcon, "icon/size/md", "color/utility/foreground", "icon/stroke/medium");
      socialRow.appendChild(socialIcon);
    }
    const image = figma.createRectangle();
    image.name = "image";
    image.resize(720, 480);
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(image);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
