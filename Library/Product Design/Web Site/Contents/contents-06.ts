/**
 * @file contents-06.ts
 * @description Schwarzgewalt Contents-06 — left-aligned h2 + two body paragraphs with links
 * @category Contents
 * @author Amelia
 * @created 2026-05-03
 */
export function buildContents06(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    const section = figma.createFrame();
    section.name = "contents-06";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "AUTO";
    section.counterAxisSizingMode = "FIXED";
    section.layoutMode = "VERTICAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "MIN";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "itemSpacing", "spacing/space/3");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Far far away...";
    await ApplyTextStyle(heading, "H4 Headline");
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    heading.textAlignHorizontal = "LEFT";
    section.appendChild(heading);
    heading.layoutSizingHorizontal = "FILL";
    const p1Text = "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean. A small river named Duden flows by their place and supplies it with the necessary regelialia. It is a paradisematic country, in which roasted parts of sentences fly into your mouth.";
    const p1 = figma.createText();
    p1.name = "body-1";
    p1.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(p1, "B2 Regular");
    await ApplyFill(p1, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    p1.textAlignHorizontal = "LEFT";
    p1.characters = p1Text;
    const vStart = p1Text.indexOf("Vokalia");
    const vEnd = vStart + "Vokalia".length;
    p1.setRangeFills(vStart, vEnd, [{ type: "SOLID", color: { r: 0.1, g: 0.4, b: 0.9 } }]);
    const cStart = p1Text.indexOf("Consonantia");
    const cEnd = cStart + "Consonantia".length;
    p1.setRangeFills(cStart, cEnd, [{ type: "SOLID", color: { r: 0.1, g: 0.4, b: 0.9 } }]);
    section.appendChild(p1);
    p1.layoutSizingHorizontal = "FILL";
    const p2Text = 'On her way she met a copy. The copy warned the Little Blind Text, that where it came from it would have been rewritten a thousand times and everything that was left from its origin would be the word "and" and the Little Blind Text should turn around and return to its own, safe country. But nothing the copy said could convince her and so it didn\\'t take long until a few insidious Copy Writers ambushed her, made her drunk with Longe and Parole and dragged her into their agency, where they abused her for their.';
    const p2 = figma.createText();
    p2.name = "body-2";
    p2.fontName = { family: "Inter", style: "Regular" };
    await ApplyTextStyle(p2, "B2 Regular");
    await ApplyFill(p2, "color/neutral/700", { r: 0.3, g: 0.3, b: 0.3 });
    p2.textAlignHorizontal = "LEFT";
    p2.characters = p2Text;
    const lbtStart = p2Text.indexOf("Little Blind Text should");
    const lbtText = "Little Blind Text";
    const lbtEnd = lbtStart + lbtText.length;
    p2.setRangeFills(lbtStart, lbtEnd, [{ type: "SOLID", color: { r: 0.1, g: 0.4, b: 0.9 } }]);
    section.appendChild(p2);
    p2.layoutSizingHorizontal = "FILL";root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
