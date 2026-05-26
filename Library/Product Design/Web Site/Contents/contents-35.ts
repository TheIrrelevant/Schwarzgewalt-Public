/**
 * @file contents-35.ts
 * @description Schwarzgewalt Contents-35 — left image + right h1+lead + two mini feature columns
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents35(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    const section = figma.createFrame();
    section.name = "contents-35";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/8", 64);
    await BindToken(section, "itemSpacing", "spacing/space/8");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const image = figma.createRectangle();
    image.name = "image";
    image.resize(340, 320);
    image.cornerRadius = 8;
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(image);
    const textCol = figma.createFrame();
    textCol.name = "text-content";
    textCol.layoutMode = "VERTICAL";
    textCol.primaryAxisSizingMode = "AUTO";
    textCol.counterAxisSizingMode = "FIXED";
    textCol.counterAxisAlignItems = "MIN";
    textCol.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(textCol, "itemSpacing", "spacing/space/3");
    textCol.fills = [];
    section.appendChild(textCol);
    textCol.layoutSizingHorizontal = "FILL";
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    textCol.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.characters = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics.";
    textCol.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const featuresRow = figma.createFrame();
    featuresRow.name = "features";
    featuresRow.layoutMode = "HORIZONTAL";
    featuresRow.primaryAxisSizingMode = "AUTO";
    featuresRow.counterAxisSizingMode = "AUTO";
    featuresRow.counterAxisAlignItems = "MIN";
    featuresRow.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(featuresRow, "itemSpacing", "spacing/space/4");
    featuresRow.fills = [];
    textCol.appendChild(featuresRow);
    featuresRow.layoutSizingHorizontal = "FILL";
    const miniCols = [
      { title: "Open Source", text: "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia." },
      { title: "Bootstrap", text: "Right at the coast of the Semantics, a large language ocean. A small river named Duden." }
    ];
    let colIdx = 1;
    for (const mc of miniCols) {
      const col = figma.createFrame();
      col.name = \`feature-\${colIdx}\`;
      col.layoutMode = "VERTICAL";
      col.primaryAxisSizingMode = "AUTO";
      col.counterAxisSizingMode = "FIXED";
      col.counterAxisAlignItems = "MIN";
      col.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(col, "itemSpacing", "spacing/space/1");
      col.fills = [];
      featuresRow.appendChild(col);
      col.layoutSizingHorizontal = "FILL";
      const title = figma.createText();
      title.name = "subheading";
      title.fontName = { family: "Inter", style: "Bold" };
      title.characters = mc.title;
      await ApplyTextStyle(title, "H5 Headline");
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      col.appendChild(title);
      title.layoutSizingHorizontal = "FILL";
      const desc = figma.createText();
      desc.name = "lead";
      desc.fontName = { family: "Inter", style: "Regular" };
      await ApplyTextStyle(desc, "B1 Regular");
      await ApplyFill(desc, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
      desc.characters = mc.text;
      col.appendChild(desc);
      desc.layoutSizingHorizontal = "FILL";
      colIdx++;
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
