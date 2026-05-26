/**
 * @file teams-08.ts
 * @description Schwarzgewalt Teams-08 — heading + lead, 2x2 grid of horizontal members (rounded image + name + position + description)
 * @category Teams
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTeams08(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    const section = figma.createFrame();
    section.name = "teams-08";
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
    section.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "itemSpacing", "spacing/space/6");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const heading = figma.createText();
    heading.name = "heading";
    heading.fontName = { family: "Inter", style: "Bold" };
    heading.characters = "Our Amazing Team";
    await ApplyTextStyle(heading, "H2 Headline");
    heading.textAlignHorizontal = "CENTER";
    await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    section.appendChild(heading);
    const lead = figma.createText();
    lead.name = "lead";
    lead.fontName = { family: "Inter", style: "Regular" };
    lead.characters = "A small river named Duden flows by their place and supplies it with the necessary regelialia. It is a paradisematic country, in which roasted parts of sentences fly into your mouth.";
    await ApplyTextStyle(lead, "B1 Regular");
    lead.textAlignHorizontal = "CENTER";
    lead.textAutoResize = "WIDTH_AND_HEIGHT";
    await ApplyFill(lead, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
    section.appendChild(lead);
    lead.layoutSizingHorizontal = "FILL";
    const members = [
      { name: "Employee Name", role: "Position", desc: "Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts." },
      { name: "Employee Name", role: "Position", desc: "Separated they live in Bookmarksgrove right at the coast of the Semantics, a large language ocean." },
      { name: "Employee Name", role: "Position", desc: "One day however a small line of blind text by the name of Lorem Ipsum decided to leave for the far World of Grammar." },
      { name: "Employee Name", role: "Position", desc: "Even the all-powerful Pointing has no control about the blind texts it is an almost unorthographic life." }
    ];
    let memberIndex = 1;
    for (let r = 0; r < 2; r++) {
      const row = figma.createFrame();
      row.name = "row-" + (r + 1);
      row.layoutMode = "HORIZONTAL";
      row.primaryAxisSizingMode = "AUTO";
      row.counterAxisSizingMode = "AUTO";
      row.primaryAxisAlignItems = "CENTER";
      row.counterAxisAlignItems = "MIN";
      row.itemSpacing = ResolveTokenValue("spacing/space/6", 48);
      await BindToken(row, "itemSpacing", "spacing/space/6");
      row.fills = [];
      section.appendChild(row);
      row.layoutSizingHorizontal = "FILL";
      for (let c = 0; c < 2; c++) {
        const m = members[r * 2 + c];
        const member = figma.createFrame();
        member.name = "member-" + memberIndex;
        member.layoutMode = "HORIZONTAL";
        member.primaryAxisSizingMode = "AUTO";
        member.counterAxisSizingMode = "AUTO";
        member.primaryAxisAlignItems = "MIN";
        member.counterAxisAlignItems = "MIN";
        member.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
        await BindToken(member, "itemSpacing", "spacing/space/3");
        member.fills = [];
        row.appendChild(member);
        member.layoutSizingHorizontal = "FILL";
        const image = figma.createRectangle();
        image.name = "image";
        image.resize(160, 160);
        image.cornerRadius = 8;
        await ApplyFill(image, "color/neutral/100", { r: 0.9, g: 0.9, b: 0.9 });
        member.appendChild(image);
        const info = figma.createFrame();
        info.name = "info";
        info.layoutMode = "VERTICAL";
        info.primaryAxisSizingMode = "AUTO";
        info.counterAxisSizingMode = "AUTO";
        info.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
        await BindToken(info, "itemSpacing", "spacing/space/1");
        info.fills = [];
        member.appendChild(info);
        info.layoutSizingHorizontal = "FILL";
        const nameText = figma.createText();
        nameText.name = "name";
        nameText.fontName = { family: "Inter", style: "Bold" };
        nameText.characters = m.name;
        await ApplyTextStyle(nameText, "H5 Headline");
        await ApplyFill(nameText, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
        info.appendChild(nameText);
        const roleText = figma.createText();
        roleText.name = "role";
        roleText.fontName = { family: "Inter", style: "Regular" };
        roleText.characters = m.role;
        await ApplyTextStyle(roleText, "B1 Regular");
        await ApplyFill(roleText, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
        info.appendChild(roleText);
        const descText = figma.createText();
        descText.name = "description";
        descText.fontName = { family: "Inter", style: "Regular" };
        descText.characters = m.desc;
        await ApplyTextStyle(descText, "B2 Regular");
        descText.textAutoResize = "WIDTH_AND_HEIGHT";
        await ApplyFill(descText, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
        info.appendChild(descText);
        descText.layoutSizingHorizontal = "FILL";
        memberIndex++;
      }
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
