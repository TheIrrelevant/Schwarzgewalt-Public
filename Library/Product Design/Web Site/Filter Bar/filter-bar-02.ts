/**
 * @file filter-bar-02.ts
 * @description Schwarzgewalt Filter Bar-02 -- accordion-style filter cards with expanded body, two stacked filters
 * @category Filter Bar
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI application/filters/2.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildFilterBar02(rootFrameId: string): string {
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

    async function styleIcon(icon, sizeToken, colorToken, strokeToken) {
      const px = ResolveTokenValue(sizeToken, 24);
      icon.resize(px, px);
      try { await BindToken(icon, "width", sizeToken); } catch (e) { /* skip */ }
      try { await BindToken(icon, "height", sizeToken); } catch (e) { /* skip */ }
      const vectors = icon.findAll(function (n) { return 'strokes' in n && Array.isArray(n.strokes) && n.strokes.length > 0; });
      for (const v of vectors) {
        try { await BindStrokeColor(v, colorToken); } catch (e) { /* skip */ }
        if (strokeToken) {
          v.strokeWeight = ResolveTokenValue(strokeToken, 2);
          try { await BindToken(v, "strokeWeight", strokeToken); } catch (e) { /* skip */ }
        }
      }
    }

    const section = figma.createFrame();
    section.name = 'filter-bar-02';
    section.clipsContent = false;
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = 'VERTICAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'CENTER';
    section.paddingTop = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "paddingTop", "spacing/space/3");
    section.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "paddingBottom", "spacing/space/3");
    // outer pad = (1440 - max-w-md=448) / 2
    section.paddingLeft = 496;
    section.paddingRight = 496;
    section.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(section, "itemSpacing", "spacing/space/2");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    root.appendChild(section);

    const cards = [
      { label: 'Availability', kind: 'checkboxes' },
      { label: 'Price', kind: 'price' },
    ];
    for (let i = 0; i < cards.length; i++) {
      const card = figma.createFrame();
      card.name = 'filter-card-' + (i + 1);
      card.clipsContent = false;
      card.layoutMode = 'VERTICAL';
      card.primaryAxisSizingMode = 'AUTO';
      card.counterAxisSizingMode = 'AUTO';
      await BindToken(card, "topLeftRadius", "shape/corner/sm");
      await BindToken(card, "topRightRadius", "shape/corner/sm");
      await BindToken(card, "bottomLeftRadius", "shape/corner/sm");
      await BindToken(card, "bottomRightRadius", "shape/corner/sm");
      card.strokes = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
      card.strokeWeight = ResolveTokenValue("border/width/thin", 1);
      await BindStrokeColor(card, "color/utility/outline");
      await ApplyFill(card, "surface", { r: 1, g: 1, b: 1 });
      section.appendChild(card);
      card.layoutSizingHorizontal = 'FILL';
      card.layoutSizingVertical = 'HUG';

      const summary = figma.createFrame();
      summary.name = 'summary';
      summary.clipsContent = false;
      summary.layoutMode = 'HORIZONTAL';
      summary.primaryAxisSizingMode = 'AUTO';
      summary.counterAxisSizingMode = 'AUTO';
      summary.primaryAxisAlignItems = 'SPACE_BETWEEN';
      summary.counterAxisAlignItems = 'CENTER';
      summary.paddingTop = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(summary, "paddingTop", "spacing/space/1");
      summary.paddingBottom = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(summary, "paddingBottom", "spacing/space/1");
      summary.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(summary, "paddingLeft", "spacing/space/2");
      summary.paddingRight = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(summary, "paddingRight", "spacing/space/2");
      summary.fills = [];
      card.appendChild(summary);
      summary.layoutSizingHorizontal = 'FILL';
      summary.layoutSizingVertical = 'HUG';

      const summaryLabel = figma.createText();
      summaryLabel.name = 'summary-label';
      summaryLabel.characters = cards[i].label;
      await ApplyTextStyle(summaryLabel, "Button Medium");
      await ApplyFill(summaryLabel, "color/neutral/900", { r: 0.25, g: 0.25, b: 0.25 });
      summary.appendChild(summaryLabel);

      try {
        const chevron = await CreateIconInstance("chevron-down");
        chevron.name = 'chevron';
        summary.appendChild(chevron);
        await styleIcon(chevron, "sizing/size/xs", "color/neutral/900", "border/width/medium");
      } catch (e) { /* icon missing -- skip */ }

      const body = figma.createFrame();
      body.name = 'body';
      body.clipsContent = false;
      body.layoutMode = 'VERTICAL';
      body.primaryAxisSizingMode = 'AUTO';
      body.counterAxisSizingMode = 'AUTO';
      body.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(body, "itemSpacing", "spacing/space/2");
      body.strokes = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
      body.strokeWeight = ResolveTokenValue("border/width/thin", 1);
      body.strokeTopWeight = ResolveTokenValue("border/width/thin", 1);
      body.strokeBottomWeight = 0;
      body.strokeLeftWeight = 0;
      body.strokeRightWeight = 0;
      await BindStrokeColor(body, "color/utility/outline");
      body.fills = [];
      card.appendChild(body);
      body.layoutSizingHorizontal = 'FILL';
      body.layoutSizingVertical = 'HUG';

      const meta = figma.createFrame();
      meta.name = 'meta';
      meta.clipsContent = false;
      meta.layoutMode = 'HORIZONTAL';
      meta.primaryAxisSizingMode = 'AUTO';
      meta.counterAxisSizingMode = 'AUTO';
      meta.primaryAxisAlignItems = 'SPACE_BETWEEN';
      meta.counterAxisAlignItems = 'CENTER';
      meta.paddingTop = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(meta, "paddingTop", "spacing/space/1");
      meta.paddingBottom = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(meta, "paddingBottom", "spacing/space/1");
      meta.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(meta, "paddingLeft", "spacing/space/2");
      meta.paddingRight = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(meta, "paddingRight", "spacing/space/2");
      meta.fills = [];
      body.appendChild(meta);
      meta.layoutSizingHorizontal = 'FILL';
      meta.layoutSizingVertical = 'HUG';

      const metaLabel = figma.createText();
      metaLabel.name = 'meta-label';
      metaLabel.characters = cards[i].kind === 'checkboxes' ? '0 Selected' : 'Max price is $600';
      await ApplyTextStyle(metaLabel, "B2 Regular");
      await ApplyFill(metaLabel, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      meta.appendChild(metaLabel);

      try {
        const resetLink = await CreateComponentInstance("Link");
        resetLink.name = 'reset-link';
        ConfigureLink(resetLink, { label: 'Reset' });
        meta.appendChild(resetLink);
      } catch (e) {
        const resetText = figma.createText();
        resetText.name = 'reset-fallback';
        resetText.characters = 'Reset';
        await ApplyTextStyle(resetText, "L2 Medium");
        await ApplyFill(resetText, "color/primary/600", { r: 0.11, g: 0.11, b: 0.11 });
        meta.appendChild(resetText);
      }

      const content = figma.createFrame();
      content.name = 'content';
      content.clipsContent = false;
      content.layoutMode = cards[i].kind === 'checkboxes' ? 'VERTICAL' : 'HORIZONTAL';
      content.primaryAxisSizingMode = 'AUTO';
      content.counterAxisSizingMode = 'AUTO';
      content.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(content, "itemSpacing", "spacing/space/1");
      content.paddingTop = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(content, "paddingTop", "spacing/space/2");
      content.paddingBottom = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(content, "paddingBottom", "spacing/space/2");
      content.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(content, "paddingLeft", "spacing/space/2");
      content.paddingRight = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(content, "paddingRight", "spacing/space/2");
      content.fills = [];
      body.appendChild(content);
      content.layoutSizingHorizontal = 'FILL';
      content.layoutSizingVertical = 'HUG';

      if (cards[i].kind === 'checkboxes') {
        const options = ['Option 1', 'Option 2', 'Option 3'];
        for (let j = 0; j < options.length; j++) {
          try {
            const cb = await CreateComponentInstance("Checkbox");
            cb.name = 'checkbox-' + (j + 1);
            ConfigureCheckbox(cb, { label: options[j], showLabel: true });
            content.appendChild(cb);
          } catch (e) { /* checkbox missing -- skip */ }
        }
      } else {
        const minWrap = figma.createFrame();
        minWrap.name = 'min-wrap';
        minWrap.clipsContent = false;
        minWrap.layoutMode = 'VERTICAL';
        minWrap.primaryAxisSizingMode = 'AUTO';
        minWrap.counterAxisSizingMode = 'AUTO';
        minWrap.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
        await BindToken(minWrap, "itemSpacing", "spacing/space/1");
        minWrap.fills = [];
        content.appendChild(minWrap);
        minWrap.layoutSizingHorizontal = 'FILL';
        minWrap.layoutSizingVertical = 'HUG';

        const minLabel = figma.createText();
        minLabel.name = 'min-label';
        minLabel.characters = 'Min';
        await ApplyTextStyle(minLabel, "Caption Regular");
        await ApplyFill(minLabel, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
        minWrap.appendChild(minLabel);

        try {
          const minInput = await CreateComponentInstance("TextInput/Size=md, Appearance=standard, State=default, Monospaced=false");
          minInput.name = 'min-input';
          ConfigureTextInput(minInput, { value: '0' });
          minWrap.appendChild(minInput);
          minInput.layoutSizingHorizontal = 'FILL';
        } catch (e) { /* input missing -- skip */ }

        const maxWrap = figma.createFrame();
        maxWrap.name = 'max-wrap';
        maxWrap.clipsContent = false;
        maxWrap.layoutMode = 'VERTICAL';
        maxWrap.primaryAxisSizingMode = 'AUTO';
        maxWrap.counterAxisSizingMode = 'AUTO';
        maxWrap.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
        await BindToken(maxWrap, "itemSpacing", "spacing/space/1");
        maxWrap.fills = [];
        content.appendChild(maxWrap);
        maxWrap.layoutSizingHorizontal = 'FILL';
        maxWrap.layoutSizingVertical = 'HUG';

        const maxLabel = figma.createText();
        maxLabel.name = 'max-label';
        maxLabel.characters = 'Max';
        await ApplyTextStyle(maxLabel, "Caption Regular");
        await ApplyFill(maxLabel, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
        maxWrap.appendChild(maxLabel);

        try {
          const maxInput = await CreateComponentInstance("TextInput/Size=md, Appearance=standard, State=default, Monospaced=false");
          maxInput.name = 'max-input';
          ConfigureTextInput(maxInput, { value: '600' });
          maxWrap.appendChild(maxInput);
          maxInput.layoutSizingHorizontal = 'FILL';
        } catch (e) { /* input missing -- skip */ }
      }
    }

    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
