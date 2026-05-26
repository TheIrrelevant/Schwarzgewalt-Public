/**
 * @file features-15.ts
 * @description Schwarzgewalt Features-15 — Left (title + lead + 2 icon rows), phone mockup right
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures15(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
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
    // Features-15: Left (title + lead + 2 icon rows), phone mockup right
    const section = figma.createFrame();
    section.name = 'features-15';
    section.layoutMode = 'HORIZONTAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'CENTER';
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
    // Left content
    const left = figma.createFrame();
    left.name = 'content';
    left.layoutMode = 'VERTICAL';
    left.primaryAxisSizingMode = 'AUTO';
    left.counterAxisSizingMode = 'AUTO';
    left.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(left, "itemSpacing", "spacing/space/4");
    left.fills = [];
    section.appendChild(left);
    left.layoutSizingHorizontal = 'FILL';
    left.layoutSizingVertical = 'HUG';
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Features';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    left.appendChild(heading);
    const lead = figma.createText();
    lead.name = 'lead';
    lead.characters = 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.';
    await ApplyTextStyle(lead, "H5 Headline");
    left.appendChild(lead);
    lead.layoutSizingHorizontal = 'FILL';
    // Feature row 1: icon left + text right
    const row1 = figma.createFrame();
    row1.name = 'feature-row-1';
    row1.layoutMode = 'HORIZONTAL';
    row1.primaryAxisSizingMode = 'AUTO';
    row1.counterAxisSizingMode = 'AUTO';
    row1.counterAxisAlignItems = 'MIN';
    row1.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(row1, "itemSpacing", "spacing/space/2");
    row1.fills = [];
    left.appendChild(row1);
    row1.layoutSizingHorizontal = 'FILL';
    row1.layoutSizingVertical = 'HUG';
    const icon1 = await CreateIconInstance("sparkles");
    icon1.name = 'Icon/sparkles';
    await styleIcon(icon1, "icon/size/xl", "color/utility/foreground", "icon/stroke/medium");
    row1.appendChild(icon1);
    const text1 = figma.createText();
    text1.name = 'description';
    text1.characters = 'A small river named Duden flows by their place and supplies it with the necessary regelialia. It is a paradisematic country, in which roasted parts of sentences.';
    await ApplyTextStyle(text1, "B2 Regular");
    row1.appendChild(text1);
    text1.layoutSizingHorizontal = 'FILL';
    // Feature row 2: text left + icon right (reversed)
    const row2 = figma.createFrame();
    row2.name = 'feature-row-2';
    row2.layoutMode = 'HORIZONTAL';
    row2.primaryAxisSizingMode = 'AUTO';
    row2.counterAxisSizingMode = 'AUTO';
    row2.counterAxisAlignItems = 'MIN';
    row2.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(row2, "itemSpacing", "spacing/space/2");
    row2.fills = [];
    left.appendChild(row2);
    row2.layoutSizingHorizontal = 'FILL';
    row2.layoutSizingVertical = 'HUG';
    const text2 = figma.createText();
    text2.name = 'description';
    text2.characters = 'When she reached the first hills of the Italic Mountains, she had a last view back on the skyline of her hometown Bookmarksgrove, there live the blind texts.';
    await ApplyTextStyle(text2, "B2 Regular");
    text2.textAlignHorizontal = 'RIGHT';
    row2.appendChild(text2);
    text2.layoutSizingHorizontal = 'FILL';
    const icon2 = await CreateIconInstance("zap");
    icon2.name = 'Icon/zap';
    await styleIcon(icon2, "icon/size/xl", "color/utility/foreground", "icon/stroke/medium");
    row2.appendChild(icon2);
    // Phone mockup right
    const phone = figma.createRectangle();
    phone.name = 'phone-mockup';
    phone.resize(200, 400);
    phone.cornerRadius = 16;
    await ApplyFill(phone, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(phone);
    return { id: section.id, name: section.name };
  `;
}
