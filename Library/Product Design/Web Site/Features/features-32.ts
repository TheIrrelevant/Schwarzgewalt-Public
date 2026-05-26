/**
 * @file features-32.ts
 * @description Schwarzgewalt Features-32 — 3 white cards (title + description + read more link), left-aligned
 * @category Features
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFeatures32(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Features-32: 3 white cards (title + description + read more link), left-aligned
    const section = figma.createFrame();
    section.name = 'features-32';
    section.layoutMode = 'HORIZONTAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'MIN';
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/neutral/50", { r: 0.96, g: 0.96, b: 0.96 });
    section.layoutSizingVertical = 'HUG';
    root.appendChild(section);
    const cards = [
      ['Feature 1', 'Far far away, behind the word mountains, far from the country Vokalia, there live the blind texts.'],
      ['Feature 2', 'Separated they live in Bookmarks right at the coast of the Semantics, a large language ocean.'],
      ['Feature 3', 'A small river named Duden flows by their small place and supplies it with the necessary regelialia.'],
    ];
    let cardIndex = 0;
    for (const [title, desc] of cards) {
      cardIndex++;
      const card = figma.createFrame();
      card.name = "Card";
      section.appendChild(card);
      card.layoutSizingHorizontal = 'FILL';
      card.layoutSizingVertical = 'HUG';
      const t = figma.createText();
      t.name = 'title';
      t.characters = title;
      await ApplyTextStyle(t, "H4 Headline");
      t.fontName = { family: 'Inter', style: 'Bold' };
      card.appendChild(t);
      const d = figma.createText();
      d.name = 'description';
      d.characters = desc;
      await ApplyTextStyle(d, "B2 Regular");
      card.appendChild(d);
      d.layoutSizingHorizontal = 'FILL';
      const linkFrame = figma.createFrame();
      linkFrame.name = "Link/Appearance=default, State=default";
      card.appendChild(linkFrame);
      linkFrame.layoutSizingVertical = 'HUG';
      const linkText = figma.createText();
      linkText.name = 'label';
      linkText.characters = 'Read more';
      await ApplyTextStyle(linkText, "B2 Regular");
      await ApplyFill(linkText, "color/primary/500", { r: 0.0, g: 0.48, b: 1.0 });
      linkFrame.appendChild(linkText);
    }
    return { id: section.id, name: section.name };
  `;
}
