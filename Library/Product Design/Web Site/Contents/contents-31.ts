/**
 * @file contents-31.ts
 * @description Schwarzgewalt Contents-31 — two text columns + right image (3-column)
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents31(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) { const b = child.y + child.height; if (b > maxY) maxY = b; }
    const section = figma.createFrame();
    section.name = "contents-31";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "itemSpacing", "spacing/space/6");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const cols = [
      { title: "Your Website", text: "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts." },
      { title: "Amazing Design", text: "Right at the coast of the Semantics, a large language ocean. A small river named Dude a rge language ocean there live the blind." }
    ];
    let colIdx = 1;
    for (const col of cols) {
      const colFrame = figma.createFrame();
      colFrame.name = \`col-\${colIdx}\`;
      colFrame.layoutMode = "VERTICAL";
      colFrame.primaryAxisSizingMode = "AUTO";
      colFrame.counterAxisSizingMode = "FIXED";
      colFrame.counterAxisAlignItems = "MIN";
      colFrame.itemSpacing = ResolveTokenValue("spacing/space/2", 12); await BindToken(colFrame, "itemSpacing", "spacing/space/2");
      colFrame.fills = [];
      section.appendChild(colFrame);
      colFrame.layoutSizingHorizontal = "FILL";
      const title = figma.createText();
      title.name = "subheading";
      title.fontName = { family: "Inter", style: "Bold" };
      title.characters = col.title;
      await ApplyTextStyle(title, "H4 Headline");
      await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      colFrame.appendChild(title);
      title.layoutSizingHorizontal = "FILL";
      const lead = figma.createText();
      lead.name = "lead";
      lead.fontName = { family: "Inter", style: "Regular" };
      await ApplyTextStyle(lead, "B1 Regular");
      await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
      lead.characters = col.text;
      colFrame.appendChild(lead);
      lead.layoutSizingHorizontal = "FILL";
      const link = figma.createFrame();
      link.name = "Link/Appearance=default, State=default";
      const linkLabel = figma.createText();
      linkLabel.name = "label";
      linkLabel.characters = "Read More";
      link.appendChild(linkLabel);
      colFrame.appendChild(link);
      colIdx++;
    }
    const image = figma.createRectangle();
    image.name = "image";
    image.resize(340, 280);
    image.cornerRadius = 8;
    await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
    section.appendChild(image);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
