/**
 * @file features-13.ts
 * @description Schwarzgewalt Features-13 — 3 features right-aligned, phone mockup center, 3 features left-aligned
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures13(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-13: 3 features right-aligned | phone mockup center | 3 features left-aligned
    const section = figma.createFrame();
    section.name = 'features-13';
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
    section.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "itemSpacing", "spacing/space/6");
    section.fills = [];
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    const leftFeatures = [
      ['Feature One', 'Far far away, behind the word mountains is hope.'],
      ['Feature Two', 'On her way she met a copy of the Little Blind Text.'],
      ['Feature Three', 'Even the all-powerful has no control about the blind texts'],
    ];
    const rightFeatures = [
      ['Feature Four', 'Duden flows by their place, behind the word mountains.'],
      ['Feature Five', 'Separated they live in Bookmark right at the coast'],
      ['Feature Six', 'A small river named Duden flows by their place and supplies it'],
    ];
    // Left column (right-aligned text)
    const leftCol = figma.createFrame();
    leftCol.name = 'left-features';
    leftCol.layoutMode = 'VERTICAL';
    leftCol.primaryAxisSizingMode = 'AUTO';
    leftCol.counterAxisSizingMode = 'AUTO';
    leftCol.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(leftCol, "itemSpacing", "spacing/space/4");
    leftCol.fills = [];
    section.appendChild(leftCol);
    leftCol.layoutSizingHorizontal = 'FILL';
    leftCol.layoutSizingVertical = 'HUG';
    for (const [title, desc] of leftFeatures) {
      const feat = figma.createFrame();
      feat.name = title;
      feat.layoutMode = 'VERTICAL';
      feat.primaryAxisSizingMode = 'AUTO';
      feat.counterAxisSizingMode = 'AUTO';
      feat.primaryAxisAlignItems = 'MAX';
      feat.counterAxisAlignItems = 'MAX';
      feat.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(feat, "itemSpacing", "spacing/space/1");
      feat.fills = [];
      leftCol.appendChild(feat);
      feat.layoutSizingHorizontal = 'FILL';
      feat.layoutSizingVertical = 'HUG';
      const icon = await CreateIconInstance("sparkles");
      icon.name = "Icon/sparkles";
      icon.resize(48, 48);
      feat.appendChild(icon);
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "B1 Regular");
      t.fontName = { family: 'Inter', style: 'Bold' };
      t.textAlignHorizontal = 'RIGHT';
      feat.appendChild(t);
      t.layoutSizingHorizontal = 'FILL';
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      d.textAlignHorizontal = 'RIGHT';
      feat.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
    }
    // Center phone mockup
    const phone = figma.createRectangle();
    phone.name = 'phone-mockup';
    phone.resize(200, 400);
    phone.cornerRadius = 16;
    await ApplyFill(phone, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(phone);
    // Right column (left-aligned text)
    const rightCol = figma.createFrame();
    rightCol.name = 'right-features';
    rightCol.layoutMode = 'VERTICAL';
    rightCol.primaryAxisSizingMode = 'AUTO';
    rightCol.counterAxisSizingMode = 'AUTO';
    rightCol.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(rightCol, "itemSpacing", "spacing/space/4");
    rightCol.fills = [];
    section.appendChild(rightCol);
    rightCol.layoutSizingHorizontal = 'FILL';
    rightCol.layoutSizingVertical = 'HUG';
    for (const [title, desc] of rightFeatures) {
      const feat = figma.createFrame();
      feat.name = title;
      feat.layoutMode = 'VERTICAL';
      feat.primaryAxisSizingMode = 'AUTO';
      feat.counterAxisSizingMode = 'AUTO';
      feat.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(feat, "itemSpacing", "spacing/space/1");
      feat.fills = [];
      rightCol.appendChild(feat);
      feat.layoutSizingHorizontal = 'FILL';
      feat.layoutSizingVertical = 'HUG';
      const icon = await CreateIconInstance("sparkles");
      icon.name = "Icon/sparkles";
      icon.resize(48, 48);
      feat.appendChild(icon);
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "B1 Regular");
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
