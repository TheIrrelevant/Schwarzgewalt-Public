/**
 * @file footer-10.ts
 * @description Schwarzgewalt Footer-10 — 3 columns (Country A, Country B, About Us) + copyright, dark bg
 * @category Footers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildFooter10(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');
    // Footer-10: 3 columns (Country A, Country B, About Us) + copyright, dark bg
    const footer = figma.createFrame();
    footer.name = "footer-10";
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
    footer.itemSpacing = ResolveTokenValue("spacing/space/5", 40);
    await BindToken(footer, "itemSpacing", "spacing/space/5");
    await ApplyFill(footer, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    footer.layoutSizingVertical = 'HUG';
    root.appendChild(footer);
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
    const white = { type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } };
    // Columns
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
    // Country A
    const colA = figma.createFrame();
    colA.name = 'country-a';
    colA.layoutMode = 'VERTICAL';
    colA.primaryAxisSizingMode = 'AUTO';
    colA.counterAxisSizingMode = 'AUTO';
    colA.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(colA, "itemSpacing", "spacing/space/1");
    colA.fills = [];
    columns.appendChild(colA);
    colA.layoutSizingHorizontal = 'FILL';
    colA.layoutSizingVertical = 'HUG';
    const aTitle = figma.createText();
    aTitle.name = 'title';
    aTitle.characters = 'Country A';
    await ApplyTextStyle(aTitle, "H5 Headline");
    aTitle.fontName = { family: 'Inter', style: 'Bold' };
    aTitle.fills = [white];
    colA.appendChild(aTitle);
    const aAddr = figma.createText();
    aAddr.name = 'address';
    aAddr.characters = 'Street Address 52\\nContact Name';
    await ApplyTextStyle(aAddr, "B2 Regular");
    aAddr.fills = [white];
    colA.appendChild(aAddr);
    const aPhone = figma.createText();
    aPhone.name = 'phone';
    aPhone.characters = '+44 827 312 5002';
    await ApplyTextStyle(aPhone, "B2 Regular");
    aPhone.fills = [white];
    colA.appendChild(aPhone);
    const aEmail = figma.createText();
    aEmail.name = 'email';
    aEmail.characters = 'countrya@amazing.com';
    await ApplyTextStyle(aEmail, "B2 Regular");
    aEmail.fills = [white];
    colA.appendChild(aEmail);
    // Country B
    const colB = figma.createFrame();
    colB.name = 'country-b';
    colB.layoutMode = 'VERTICAL';
    colB.primaryAxisSizingMode = 'AUTO';
    colB.counterAxisSizingMode = 'AUTO';
    colB.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(colB, "itemSpacing", "spacing/space/1");
    colB.fills = [];
    columns.appendChild(colB);
    colB.layoutSizingHorizontal = 'FILL';
    colB.layoutSizingVertical = 'HUG';
    const bTitle = figma.createText();
    bTitle.name = 'title';
    bTitle.characters = 'Country B';
    await ApplyTextStyle(bTitle, "H5 Headline");
    bTitle.fontName = { family: 'Inter', style: 'Bold' };
    bTitle.fills = [white];
    colB.appendChild(bTitle);
    const bAddr = figma.createText();
    bAddr.name = 'address';
    bAddr.characters = 'Street Address 100\\nContact Name';
    await ApplyTextStyle(bAddr, "B2 Regular");
    bAddr.fills = [white];
    colB.appendChild(bAddr);
    const bPhone = figma.createText();
    bPhone.name = 'phone';
    bPhone.characters = '+13 827 312 5002';
    await ApplyTextStyle(bPhone, "B2 Regular");
    bPhone.fills = [white];
    colB.appendChild(bPhone);
    const bEmail = figma.createText();
    bEmail.name = 'email';
    bEmail.characters = 'countryb@amazing.com';
    await ApplyTextStyle(bEmail, "B2 Regular");
    bEmail.fills = [white];
    colB.appendChild(bEmail);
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
    aboutTitle.fills = [white];
    aboutCol.appendChild(aboutTitle);
    const aboutText = figma.createText();
    aboutText.name = 'description';
    aboutText.characters = 'Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts.';
    await ApplyTextStyle(aboutText, "B2 Regular");
    aboutText.fills = [white];
    aboutCol.appendChild(aboutText);
    aboutText.layoutSizingHorizontal = 'FILL';
    // Copyright
    const copy = figma.createText();
    copy.name = 'copyright';
    copy.characters = '© 2018 Schwarzgewalt. All Rights Reserved';
    await ApplyTextStyle(copy, "B2 Regular");
    copy.textAlignHorizontal = 'CENTER';
    copy.fills = [white];
    footer.appendChild(copy);
    copy.layoutSizingHorizontal = 'FILL';
    return { id: footer.id, name: footer.name };
  `;
}
