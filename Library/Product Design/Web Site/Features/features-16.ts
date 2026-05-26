/**
 * @file features-16.ts
 * @description Schwarzgewalt Features-16 — Title+lead top, phone mockup left + 3 stacked features right
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures16(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-16: Title+lead top, phone mockup left + 3 stacked features right
    const section = figma.createFrame();
    section.name = 'features-16';
    section.layoutMode = 'VERTICAL';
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
    section.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "itemSpacing", "spacing/space/6");
    section.fills = [];
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    // Top: title + lead centered
    const top = figma.createFrame();
    top.name = 'intro';
    top.layoutMode = 'VERTICAL';
    top.primaryAxisSizingMode = 'AUTO';
    top.counterAxisSizingMode = 'FIXED';
    top.resize(800, 100);
    top.primaryAxisAlignItems = 'CENTER';
    top.counterAxisAlignItems = 'CENTER';
    top.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(top, "itemSpacing", "spacing/space/2");
    top.fills = [];
    section.appendChild(top);
    top.layoutSizingVertical = 'HUG';
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Schwarzgewalt Design Blocks';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    heading.textAlignHorizontal = 'CENTER';
    top.appendChild(heading);
    const lead = figma.createText();
    lead.name = 'lead';
    lead.characters = 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.';
    await ApplyTextStyle(lead, "B1 Regular");
    lead.textAlignHorizontal = 'CENTER';
    top.appendChild(lead);
    lead.layoutSizingHorizontal = 'FILL';
    // Bottom: phone left + features right
    const bottom = figma.createFrame();
    bottom.name = 'content';
    bottom.layoutMode = 'HORIZONTAL';
    bottom.primaryAxisSizingMode = 'AUTO';
    bottom.counterAxisSizingMode = 'AUTO';
    bottom.primaryAxisAlignItems = 'CENTER';
    bottom.counterAxisAlignItems = 'CENTER';
    bottom.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(bottom, "itemSpacing", "spacing/space/8");
    bottom.fills = [];
    section.appendChild(bottom);
    bottom.layoutSizingHorizontal = 'FILL';
    bottom.layoutSizingVertical = 'HUG';
    const phone = figma.createRectangle();
    phone.name = 'phone-mockup';
    phone.resize(200, 400);
    phone.cornerRadius = 16;
    await ApplyFill(phone, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    bottom.appendChild(phone);
    const features = figma.createFrame();
    features.name = 'features';
    features.layoutMode = 'VERTICAL';
    features.primaryAxisSizingMode = 'AUTO';
    features.counterAxisSizingMode = 'AUTO';
    features.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(features, "itemSpacing", "spacing/space/4");
    features.fills = [];
    bottom.appendChild(features);
    features.layoutSizingHorizontal = 'FILL';
    features.layoutSizingVertical = 'HUG';
    const items = [
      ['Feature One', 'A small river named Duden flows by their place and supplies it with the necessary regelialia. It is a paradisematic country, in which roasted parts of sentences.'],
      ['Feature Two', 'When she reached the first hills of the Italic Mountains, she had a last view back on the skyline of her hometown Bookmarksgrove, there live the blind texts.'],
      ['Feature Three', 'Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life One day however a small line of blind text by the name of Lorem Ipsum.'],
    ];
    for (const [title, desc] of items) {
      const feat = figma.createFrame();
      feat.name = title;
      feat.layoutMode = 'VERTICAL';
      feat.primaryAxisSizingMode = 'AUTO';
      feat.counterAxisSizingMode = 'AUTO';
      feat.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(feat, "itemSpacing", "spacing/space/1");
      feat.fills = [];
      features.appendChild(feat);
      feat.layoutSizingHorizontal = 'FILL';
      feat.layoutSizingVertical = 'HUG';
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H5 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      feat.appendChild(t);
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      feat.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
    }
    return { id: section.id, name: section.name };
  `;
}
