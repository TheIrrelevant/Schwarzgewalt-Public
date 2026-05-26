/**
 * @file experience-02.ts
 * @description Schwarzgewalt Experience-02 -- vertical timeline with center bullet, alternating left/right entries
 * @category Experience
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI application/timelines/2.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildExperience02(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root || root.type !== "FRAME") throw new Error("Root frame not found");
    let maxY = 0;
    for (const child of root.children) {
      const b = child.y + child.height;
      if (b > maxY) maxY = b;
    }
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });

    const section = figma.createFrame();
    section.name = 'experience-02';
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = 'VERTICAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'CENTER';
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    // outer pad = (1440 - max-w-xl=576) / 2
    section.paddingLeft = 432;
    section.paddingRight = 432;
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;

    const list = figma.createFrame();
    list.name = 'list';
    list.layoutMode = 'VERTICAL';
    list.primaryAxisSizingMode = 'AUTO';
    list.counterAxisSizingMode = 'AUTO';
    list.itemSpacing = ResolveTokenValue("spacing/space/5", 40);
    await BindToken(list, "itemSpacing", "spacing/space/5");
    list.fills = [];
    section.appendChild(list);
    list.layoutSizingHorizontal = 'FILL';
    list.layoutSizingVertical = 'HUG';

    const entries = [
      ['12/02/2025', 'Kickoff', 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Fuga officiis tempora ipsum adipisci tenetur sunt quae exercitationem sed pariatur porro!'],
      ['5/03/2025', 'First Milestone', 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Fuga officiis tempora ipsum adipisci tenetur sunt quae exercitationem sed pariatur porro!'],
      ['24/04/2025', 'Launch', 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Fuga officiis tempora ipsum adipisci tenetur sunt quae exercitationem sed pariatur porro!'],
    ];
    for (let i = 0; i < entries.length; i++) {
      const isOdd = i % 2 === 1;
      const item = figma.createFrame();
      item.name = 'item-' + (i + 1);
      item.layoutMode = 'HORIZONTAL';
      item.primaryAxisSizingMode = 'AUTO';
      item.counterAxisSizingMode = 'AUTO';
      item.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(item, "itemSpacing", "spacing/space/2");
      item.primaryAxisAlignItems = isOdd ? 'MAX' : 'MIN';
      item.counterAxisAlignItems = 'MIN';
      item.fills = [];
      list.appendChild(item);
      item.layoutSizingHorizontal = 'FILL';
      item.layoutSizingVertical = 'HUG';

      const body = figma.createFrame();
      body.name = 'body';
      body.layoutMode = 'VERTICAL';
      body.primaryAxisSizingMode = 'AUTO';
      body.counterAxisSizingMode = 'AUTO';
      body.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(body, "itemSpacing", "spacing/space/1");
      body.fills = [];

      const dot = figma.createEllipse();
      dot.name = 'bullet';
      dot.resize(12, 12);
      await ApplyFill(dot, "color/primary/600", { r: 0.15, g: 0.39, b: 0.92 });

      if (isOdd) {
        item.appendChild(body);
        item.appendChild(dot);
      } else {
        item.appendChild(dot);
        item.appendChild(body);
      }
      dot.layoutSizingHorizontal = 'FIXED';
      dot.layoutSizingVertical = 'FIXED';
      body.resize(240, 1);
      body.layoutSizingHorizontal = 'FIXED';
      body.layoutSizingVertical = 'HUG';

      const date = figma.createText();
      date.name = 'date';
      date.characters = entries[i][0];
      await ApplyTextStyle(date, "Caption Regular");
      await ApplyFill(date, "color/neutral/900", { r: 0.25, g: 0.25, b: 0.25 });
      body.appendChild(date);

      const heading = figma.createText();
      heading.name = 'heading';
      heading.characters = entries[i][1];
      await ApplyTextStyle(heading, "H5 Headline");
      await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      body.appendChild(heading);
      heading.layoutSizingHorizontal = 'FILL';

      const desc = figma.createText();
      desc.name = 'description';
      desc.characters = entries[i][2];
      await ApplyTextStyle(desc, "B2 Regular");
      await ApplyFill(desc, "color/neutral/900", { r: 0.25, g: 0.25, b: 0.25 });
      body.appendChild(desc);
      desc.layoutSizingHorizontal = 'FILL';
    }

    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
