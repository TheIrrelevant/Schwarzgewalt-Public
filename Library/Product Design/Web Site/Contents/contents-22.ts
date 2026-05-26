/**
 * @file contents-22.ts
 * @description Schwarzgewalt Contents-22 — centered logo+h1+lead+button+version
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents22(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-22";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "CENTER";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(section, "itemSpacing", "spacing/space/2");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const logo = figma.createRectangle();
    logo.name = "logo";
    logo.resize(200, 60);
    logo.cornerRadius = 4;
    await ApplyFill(logo, "color/neutral/200", { r: 0.85, g: 0.85, b: 0.85 });
    section.appendChild(logo);
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Schwarzgewalt Design Blocks";
    await ApplyTextStyle(heading, "H2 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "CENTER";
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(lead, "B1 Regular");
    await ApplyFill(lead, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    lead.textAlignHorizontal = "CENTER";
    lead.characters = "Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean. A small river named Duden flows by their place and supplies";
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const btn = figma.createFrame();
    btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";
    const btnLabel = figma.createText();
    btnLabel.name = "label";
    btnLabel.characters = "Download Now";
    btn.appendChild(btnLabel);
    section.appendChild(btn);
    const version = figma.createText();
    version.name = "caption";
    version.fontName = { family: "Inter", style: "Regular" };
    version.characters = "Latest Version: 2.3.5";
    await ApplyTextStyle(version, "B3 Regular");
    await ApplyFill(version, "color/neutral/500", { r: 0.5, g: 0.5, b: 0.5 });
    version.textAlignHorizontal = "CENTER";
    section.appendChild(version);root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
