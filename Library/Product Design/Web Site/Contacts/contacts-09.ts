/**
 * @file contacts-09.ts
 * @description Schwarzgewalt Contacts-09 — gray bg, centered email, description, social icons
 * @category Contacts
 * @author Amelia
 * @created 2026-05-04
 */
export function buildContacts09(rootFrameId: string): string {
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
    section.name = "contacts-09";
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
    section.paddingLeft = 250;
    section.paddingRight = 250;
    section.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "itemSpacing", "spacing/space/3");
    await ApplyFill(section, "color/neutral/100", { r: 0.94, g: 0.94, b: 0.94 });
    section.y = maxY + 100;
    const email = figma.createText();
    email.name = "email";
    email.fontName = { family: "Inter", style: "Bold" };
    email.characters = "support@website.com";
    await ApplyTextStyle(email, "H4 Headline");
    email.textAlignHorizontal = "CENTER";
    await ApplyFill(email, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(email);
    const description = figma.createText();
    description.name = "description";
    description.fontName = { family: "Inter", style: "Regular" };
    description.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.";
    await ApplyTextStyle(description, "B1 Regular");
    description.lineHeight = { value: 28, unit: "PIXELS" };
    description.textAlignHorizontal = "CENTER";
    await ApplyFill(description, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    section.appendChild(description);
    description.layoutSizingHorizontal = "FILL";
    const socialRow = figma.createFrame();
    socialRow.name = "social-icons";
    socialRow.layoutMode = "HORIZONTAL";
    socialRow.primaryAxisSizingMode = "AUTO";
    socialRow.counterAxisSizingMode = "AUTO";
    socialRow.primaryAxisAlignItems = "CENTER";
    socialRow.counterAxisAlignItems = "CENTER";
    socialRow.paddingTop = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(socialRow, "paddingTop", "spacing/space/2");
    socialRow.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(socialRow, "itemSpacing", "spacing/space/3");
    socialRow.fills = [];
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
