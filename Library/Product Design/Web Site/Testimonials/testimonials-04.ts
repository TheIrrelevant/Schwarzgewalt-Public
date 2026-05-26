/**
 * @file testimonials-04.ts
 * @description Schwarzgewalt Testimonials-04 — 2 side-by-side containers, each with quote + small circular avatar + name
 * @category Testimonials
 * @author Amelia
 * @created 2026-05-04
 */
export function buildTestimonials04(rootFrameId: string): string {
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
    section.name = "testimonials-04";
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.primaryAxisSizingMode = "FIXED";
    section.counterAxisSizingMode = "AUTO";
    section.layoutMode = "HORIZONTAL";
    section.primaryAxisAlignItems = "CENTER";
    section.counterAxisAlignItems = "MIN";
    section.paddingTop = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingTop", "spacing/space/10");
    section.paddingBottom = ResolveTokenValue("spacing/space/10", 80);
    await BindToken(section, "paddingBottom", "spacing/space/10");
    section.paddingLeft = 150;
    section.paddingRight = 150;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    const quotes = [
      "\\u201CFar far away, behind the word mountains, far from the countries Vokalia and Consonantia, there live the blind texts. Separated they live in Bookmarksgrove right at the coast of the Semantics.\\u201D",
      "\\u201CA small river named Duden flows by their place and supplies it with the necessary regelialia. It is a paradisematic country, in which roasted parts of sentences fly into your mouth.\\u201D"
    ];
    for (let i = 0; i < 2; i++) {
      const container = figma.createFrame();
      container.name = "testimonial-" + (i + 1);
      container.layoutMode = "VERTICAL";
      container.primaryAxisSizingMode = "AUTO";
      container.counterAxisSizingMode = "AUTO";
      container.paddingTop = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingTop", "spacing/space/4");
      container.paddingBottom = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingBottom", "spacing/space/4");
      container.paddingLeft = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingLeft", "spacing/space/4");
      container.paddingRight = ResolveTokenValue("spacing/space/4", 32);
      await BindToken(container, "paddingRight", "spacing/space/4");
      container.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
      await BindToken(container, "itemSpacing", "spacing/space/3");
      container.fills = [];
      section.appendChild(container);
      container.layoutSizingHorizontal = "FILL";
      const quote = figma.createText();
      quote.name = "quote";
      quote.fontName = { family: "Inter", style: "Regular" };
      quote.characters = quotes[i];
      await ApplyTextStyle(quote, "H5 Headline");
      quote.textAutoResize = "WIDTH_AND_HEIGHT";
      await ApplyFill(quote, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      container.appendChild(quote);
      quote.layoutSizingHorizontal = "FILL";
      const attribution = figma.createFrame();
      attribution.name = "attribution";
      attribution.layoutMode = "HORIZONTAL";
      attribution.primaryAxisSizingMode = "AUTO";
      attribution.counterAxisSizingMode = "AUTO";
      attribution.primaryAxisAlignItems = "MIN";
      attribution.counterAxisAlignItems = "CENTER";
      attribution.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(attribution, "itemSpacing", "spacing/space/2");
      attribution.fills = [];
      container.appendChild(attribution);
      const avatar = figma.createEllipse();
      avatar.name = "image";
      const __avatar04Size = ResolveTokenValue("sizing/image/sm", 80);
      avatar.resize(__avatar04Size, __avatar04Size);
      await BindToken(avatar, "width", "sizing/image/sm");
      await BindToken(avatar, "height", "sizing/image/sm");
      await ApplyFill(avatar, "color/neutral/200", { r: 0.9, g: 0.9, b: 0.9 });
      attribution.appendChild(avatar);
      avatar.layoutSizingHorizontal = "FIXED";
      avatar.layoutSizingVertical = "FIXED";
      const personName = figma.createText();
      personName.name = "name";
      personName.fontName = { family: "Inter", style: "Bold" };
      personName.characters = "Person Name";
      await ApplyTextStyle(personName, "B1 Regular");
      await ApplyFill(personName, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      attribution.appendChild(personName);
    }
    root.appendChild(section);
    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
