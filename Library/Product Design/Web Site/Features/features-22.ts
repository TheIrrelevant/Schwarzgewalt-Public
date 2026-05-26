/**
 * @file features-22.ts
 * @description Schwarzgewalt Features-22 — Title + 3 alternating rows (image left/right + text)
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures22(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-22: Title + 3 alternating rows (image left/right + text)
    const section = figma.createFrame();
    section.name = 'features-22';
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
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    section.fills = [];
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    const heading = figma.createText();
    heading.name = 'heading';
    heading.characters = 'Schwarzgewalt Design Blocks';
    await ApplyTextStyle(heading, "H2 Headline");
    heading.fontName = { family: 'Inter', style: 'Bold' };
    heading.textAlignHorizontal = 'CENTER';
    section.appendChild(heading);
    const features = [
      ['Feature One', 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean.'],
      ['Feature Two', 'Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life One day however a small line of blind text by the name of Lorem Ipsum decided to leave for the far World of Grammar.'],
      ['Feature Three', 'On her way she met a copy. The copy warned the Little Blind Text, that where it came from it would have been rewritten a thousand times and everything that was left from its origin would be the word "and" and the Little Blind Text should turn around.'],
    ];
    for (let i = 0; i < features.length; i++) {
      const [title, desc] = features[i];
      const isReversed = i % 2 === 1;
      const row = figma.createFrame();
      row.name = title;
      row.layoutMode = 'HORIZONTAL';
      row.primaryAxisSizingMode = 'AUTO';
      row.counterAxisSizingMode = 'AUTO';
      row.primaryAxisAlignItems = 'CENTER';
      row.counterAxisAlignItems = 'CENTER';
      row.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
      await BindToken(row, "itemSpacing", "spacing/space/8");
      row.fills = [];
      section.appendChild(row);
      row.layoutSizingHorizontal = 'FILL';
      row.layoutSizingVertical = 'HUG';
      const img = figma.createRectangle();
      img.name = 'image';
      img.resize(360, 270);
      img.cornerRadius = 8;
      await ApplyFill(img, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
      const textCol = figma.createFrame();
      textCol.name = 'text-content';
      textCol.layoutMode = 'VERTICAL';
      textCol.primaryAxisSizingMode = 'AUTO';
      textCol.counterAxisSizingMode = 'AUTO';
      textCol.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(textCol, "itemSpacing", "spacing/space/2");
      textCol.fills = [];
      textCol.layoutSizingVertical = 'HUG';
      if (isReversed) {
        row.appendChild(textCol);
        textCol.layoutSizingHorizontal = 'FILL';
        row.appendChild(img);
      } else {
        row.appendChild(img);
        row.appendChild(textCol);
        textCol.layoutSizingHorizontal = 'FILL';
      }
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H4 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      textCol.appendChild(t);
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B1 Regular");
      textCol.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
      const linkFrame = figma.createFrame();
      linkFrame.name = "Link/Appearance=default, State=default";
      textCol.appendChild(linkFrame);
      linkFrame.layoutSizingVertical = 'HUG';
      const linkText = figma.createText();
      linkText.name = 'label';
      linkText.characters = 'Learn More \\u2192';
      await ApplyTextStyle(linkText, "B2 Regular");
      await ApplyFill(linkText, "color/primary/500", { r: 0.0, g: 0.48, b: 1.0 });
      linkFrame.appendChild(linkText);
    }
    return { id: section.id, name: section.name };
  `;
}
