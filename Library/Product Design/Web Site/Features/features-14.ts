/**
 * @file features-14.ts
 * @description Schwarzgewalt Features-14 — Phone mockup left, 3 horizontal icon+text features stacked right
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures14(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-14: Phone mockup left, 3 horizontal icon+text features stacked right
    const section = figma.createFrame();
    section.name = 'features-14';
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
    // Phone mockup
    const phone = figma.createRectangle();
    phone.name = 'phone-mockup';
    phone.resize(200, 400);
    phone.cornerRadius = 16;
    await ApplyFill(phone, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(phone);
    // Right features column
    const rightCol = figma.createFrame();
    rightCol.name = 'features';
    rightCol.layoutMode = 'VERTICAL';
    rightCol.primaryAxisSizingMode = 'AUTO';
    rightCol.counterAxisSizingMode = 'AUTO';
    rightCol.itemSpacing = ResolveTokenValue("spacing/space/5", 40);
    await BindToken(rightCol, "itemSpacing", "spacing/space/5");
    rightCol.fills = [];
    section.appendChild(rightCol);
    rightCol.layoutSizingHorizontal = 'FILL';
    rightCol.layoutSizingVertical = 'HUG';
    const features = [
      ['Feature Seven', 'Even the all-powerful Pointing has no control about the blind texts.'],
      ['Feature Seven', 'Duden flows by their place far far away, behind the word mountains.'],
      ['Feature Seven', 'A small river named Duden flows by their place and supplies it.'],
    ];
    for (const [title, desc] of features) {
      const card = figma.createFrame();
      card.name = "Card";
      rightCol.appendChild(card);
      card.layoutSizingHorizontal = 'FILL';
      card.layoutSizingVertical = 'HUG';
      const icon = await CreateIconInstance("sparkles");
      icon.name = "Icon/sparkles";
      icon.resize(48, 48);
      card.appendChild(icon);
      const textGroup = figma.createFrame();
      textGroup.name = 'text-group';
      textGroup.layoutMode = 'VERTICAL';
      textGroup.primaryAxisSizingMode = 'AUTO';
      textGroup.counterAxisSizingMode = 'AUTO';
      textGroup.itemSpacing = 4;
      textGroup.fills = [];
      card.appendChild(textGroup);
      textGroup.layoutSizingHorizontal = 'FILL';
      textGroup.layoutSizingVertical = 'HUG';
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H5 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      textGroup.appendChild(t);
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      textGroup.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
    }
    return { id: section.id, name: section.name };
  `;
}
