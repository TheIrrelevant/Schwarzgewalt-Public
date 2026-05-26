/**
 * @file footer-09.ts
 * @description Schwarzgewalt Footer-09 — Large footer with 4 columns + copyright row
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter09(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-09: Large footer — 4 columns + copyright row
    const footer = figma.createFrame();
    footer.name = "footer-09";
    footer.layoutMode = 'VERTICAL';
    footer.primaryAxisSizingMode = 'AUTO';
    footer.counterAxisSizingMode = 'FIXED';
    footer.resize(ResolveTokenValue("grid/device/desktop", 1440), 100);
    await BindToken(footer, "width", "grid/device/desktop");
    footer.primaryAxisAlignItems = 'CENTER';
    footer.counterAxisAlignItems = 'CENTER';
    footer.paddingTop = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(footer, "paddingTop", "spacing/space/8");
    footer.paddingBottom = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(footer, "paddingBottom", "spacing/space/8");
    footer.paddingLeft = 150;
    footer.paddingRight = 150;
    footer.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(footer, "itemSpacing", "spacing/space/4");
    footer.fills = [];
    footer.layoutSizingVertical = 'HUG';
    root.appendChild(footer);
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    // Columns row
    const columns = figma.createFrame();
    columns.name = 'columns';
    columns.layoutMode = 'HORIZONTAL';
    columns.primaryAxisSizingMode = 'AUTO';
    columns.counterAxisSizingMode = 'AUTO';
    columns.primaryAxisAlignItems = 'MIN';
    columns.counterAxisAlignItems = 'MIN';
    columns.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(columns, "itemSpacing", "spacing/space/6");
    columns.fills = [];
    footer.appendChild(columns);
    columns.layoutSizingHorizontal = 'FILL';
    columns.layoutSizingVertical = 'HUG';
    // Group 1
    const group1 = figma.createFrame();
    group1.name = 'group-1';
    group1.layoutMode = 'VERTICAL';
    group1.primaryAxisSizingMode = 'AUTO';
    group1.counterAxisSizingMode = 'AUTO';
    group1.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(group1, "itemSpacing", "spacing/space/1");
    group1.fills = [];
    columns.appendChild(group1);
    group1.layoutSizingHorizontal = 'FILL';
    group1.layoutSizingVertical = 'HUG';
    const g1Title = figma.createText();
    g1Title.name = 'title';
    g1Title.characters = 'Group 1';
    await ApplyTextStyle(g1Title, "H5 Headline");
    g1Title.fontName = { family: 'Inter', style: 'Bold' };
    group1.appendChild(g1Title);
    const g1Links = ['Home', 'Features', 'Pricing', 'Team', 'Contact Us'];
    for (const label of g1Links) {
      const t = figma.createText();
      t.name = label;
      t.characters = label;
      await ApplyTextStyle(t, "B2 Regular");
      group1.appendChild(t);
    }
    // Group 2
    const group2 = figma.createFrame();
    group2.name = 'group-2';
    group2.layoutMode = 'VERTICAL';
    group2.primaryAxisSizingMode = 'AUTO';
    group2.counterAxisSizingMode = 'AUTO';
    group2.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(group2, "itemSpacing", "spacing/space/1");
    group2.fills = [];
    columns.appendChild(group2);
    group2.layoutSizingHorizontal = 'FILL';
    group2.layoutSizingVertical = 'HUG';
    const g2Title = figma.createText();
    g2Title.name = 'title';
    g2Title.characters = 'Group 2';
    await ApplyTextStyle(g2Title, "H5 Headline");
    g2Title.fontName = { family: 'Inter', style: 'Bold' };
    group2.appendChild(g2Title);
    const g2Links = ['Privacy Policy', 'Terms', 'FAQ', 'Support'];
    for (const label of g2Links) {
      const t = figma.createText();
      t.name = label;
      t.characters = label;
      await ApplyTextStyle(t, "B2 Regular");
      group2.appendChild(t);
    }
    // About Us
    const aboutCol = figma.createFrame();
    aboutCol.name = 'about-us';
    aboutCol.layoutMode = 'VERTICAL';
    aboutCol.primaryAxisSizingMode = 'AUTO';
    aboutCol.counterAxisSizingMode = 'AUTO';
    aboutCol.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(aboutCol, "itemSpacing", "spacing/space/1");
    aboutCol.fills = [];
    columns.appendChild(aboutCol);
    aboutCol.layoutSizingHorizontal = 'FILL';
    aboutCol.layoutSizingVertical = 'HUG';
    const aboutTitle = figma.createText();
    aboutTitle.name = 'title';
    aboutTitle.characters = 'About Us';
    await ApplyTextStyle(aboutTitle, "H5 Headline");
    aboutTitle.fontName = { family: 'Inter', style: 'Bold' };
    aboutCol.appendChild(aboutTitle);
    const aboutText = figma.createText();
    aboutText.name = 'description';
    aboutText.characters = 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.';
    await ApplyTextStyle(aboutText, "B2 Regular");
    aboutCol.appendChild(aboutText);
    aboutText.layoutSizingHorizontal = 'FILL';
    // Follow Us
    const followCol = figma.createFrame();
    followCol.name = 'follow-us';
    followCol.layoutMode = 'VERTICAL';
    followCol.primaryAxisSizingMode = 'AUTO';
    followCol.counterAxisSizingMode = 'AUTO';
    followCol.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(followCol, "itemSpacing", "spacing/space/2");
    followCol.fills = [];
    columns.appendChild(followCol);
    followCol.layoutSizingVertical = 'HUG';
    const followTitle = figma.createText();
    followTitle.name = 'title';
    followTitle.characters = 'Follow Us';
    await ApplyTextStyle(followTitle, "H5 Headline");
    followTitle.fontName = { family: 'Inter', style: 'Bold' };
    followCol.appendChild(followTitle);
    const social = figma.createFrame();
    social.name = 'social-icons';
    social.layoutMode = 'HORIZONTAL';
    social.primaryAxisSizingMode = 'AUTO';
    social.counterAxisSizingMode = 'AUTO';
    social.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(social, "itemSpacing", "spacing/space/2");
    social.fills = [];
    followCol.appendChild(social);
    social.layoutSizingVertical = 'HUG';
    const icons = ['twitter', 'facebook', 'instagram', 'youtube', 'linkedin'];
    for (const name of icons) {
      const icon = await CreateIconInstance(name);
      icon.name = name;
      icon.resize(20, 20);
      social.appendChild(icon);
    }
    // Copyright
    const copy = figma.createText();
    copy.name = 'copyright';
    copy.characters = '© 2018 Schwarzgewalt. All Rights Reserved';
    await ApplyTextStyle(copy, "B2 Regular");
    copy.textAlignHorizontal = 'CENTER';
    footer.appendChild(copy);
    copy.layoutSizingHorizontal = 'FILL';
    return { id: footer.id, name: footer.name };
  `;
}
