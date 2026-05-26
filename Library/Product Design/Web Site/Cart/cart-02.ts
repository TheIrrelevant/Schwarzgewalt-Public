/**
 * @file cart-02.ts
 * @description Schwarzgewalt Cart-02 -- popup side panel with quantity input and remove icon per line item, stacked actions
 * @category Cart
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/carts/2.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildCart02(rootFrameId: string): string {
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
          try { await BindToken(v, "strokeWeight", strokeToken); } catch (e) { /* binding strokeWeight may not be supported on instance children */ }
        }
      }
    }

    const section = figma.createFrame();
    section.name = 'cart-02';
    section.clipsContent = false;
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = 'HORIZONTAL';
    section.primaryAxisSizingMode = 'FIXED';
    section.counterAxisSizingMode = 'AUTO';
    section.primaryAxisAlignItems = 'MAX';
    section.counterAxisAlignItems = 'MIN';
    section.paddingTop = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "paddingTop", "spacing/space/3");
    section.paddingBottom = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "paddingBottom", "spacing/space/3");
    section.paddingLeft = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "paddingLeft", "spacing/space/3");
    section.paddingRight = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(section, "paddingRight", "spacing/space/3");
    section.fills = [];
    section.y = maxY + 100;
    root.appendChild(section);

    const panel = figma.createFrame();
    panel.name = 'panel';
    panel.clipsContent = false;
    panel.layoutMode = 'VERTICAL';
    panel.primaryAxisSizingMode = 'AUTO';
    panel.counterAxisSizingMode = 'FIXED';
    panel.itemSpacing = ResolveTokenValue("spacing/space/3", 24);
    await BindToken(panel, "itemSpacing", "spacing/space/3");
    panel.paddingTop = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(panel, "paddingTop", "spacing/space/4");
    panel.paddingBottom = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(panel, "paddingBottom", "spacing/space/4");
    panel.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(panel, "paddingLeft", "spacing/space/2");
    panel.paddingRight = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(panel, "paddingRight", "spacing/space/2");
    await BindToken(panel, "topLeftRadius", "shape/corner/xs");
    await BindToken(panel, "topRightRadius", "shape/corner/xs");
    await BindToken(panel, "bottomLeftRadius", "shape/corner/xs");
    await BindToken(panel, "bottomRightRadius", "shape/corner/xs");
    panel.strokes = [{ type: 'SOLID', color: { r: 0.85, g: 0.85, b: 0.85 } }];
    panel.strokeWeight = ResolveTokenValue("border/width/thin", 1);
    await BindStrokeColor(panel, "color/utility/outline");
    await ApplyFill(panel, "surface", { r: 0.96, g: 0.96, b: 0.96 });
    section.appendChild(panel);
    panel.resize(480, 1);
    panel.layoutSizingHorizontal = 'FIXED';
    panel.layoutSizingVertical = 'HUG';

    const headerRow = figma.createFrame();
    headerRow.name = 'header-row';
    headerRow.clipsContent = false;
    headerRow.layoutMode = 'HORIZONTAL';
    headerRow.primaryAxisSizingMode = 'AUTO';
    headerRow.counterAxisSizingMode = 'AUTO';
    headerRow.primaryAxisAlignItems = 'MAX';
    headerRow.counterAxisAlignItems = 'CENTER';
    headerRow.fills = [];
    panel.appendChild(headerRow);
    headerRow.layoutSizingHorizontal = 'FILL';
    headerRow.layoutSizingVertical = 'HUG';

    try {
      const closeIcon = await CreateIconInstance("x");
      closeIcon.name = 'close-icon';
      headerRow.appendChild(closeIcon);
      await styleIcon(closeIcon, "sizing/size/xs", "color/color-dark", "border/width/medium");
    } catch (e) { /* icon missing -- skip */ }

    const list = figma.createFrame();
    list.name = 'list';
    list.clipsContent = false;
    list.layoutMode = 'VERTICAL';
    list.primaryAxisSizingMode = 'AUTO';
    list.counterAxisSizingMode = 'AUTO';
    list.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(list, "itemSpacing", "spacing/space/2");
    list.fills = [];
    panel.appendChild(list);
    list.layoutSizingHorizontal = 'FILL';
    list.layoutSizingVertical = 'HUG';

    const items = [
      { title: 'Basic Tee 6-Pack', size: 'XXS', color: 'White', qty: '1' },
      { title: 'Basic Tee 6-Pack', size: 'XXS', color: 'White', qty: '1' },
      { title: 'Basic Tee 6-Pack', size: 'XXS', color: 'White', qty: '1' },
    ];
    for (let i = 0; i < items.length; i++) {
      const item = figma.createFrame();
      item.name = 'line-item-' + (i + 1);
      item.clipsContent = false;
      item.layoutMode = 'HORIZONTAL';
      item.primaryAxisSizingMode = 'AUTO';
      item.counterAxisSizingMode = 'AUTO';
      item.counterAxisAlignItems = 'CENTER';
      item.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
      await BindToken(item, "itemSpacing", "spacing/space/2");
      item.fills = [];
      list.appendChild(item);
      item.layoutSizingHorizontal = 'FILL';
      item.layoutSizingVertical = 'HUG';

      const image = figma.createRectangle();
      image.name = 'image';
      image.resize(64, 64);
      await BindToken(image, "topLeftRadius", "shape/corner/xs");
      await BindToken(image, "topRightRadius", "shape/corner/xs");
      await BindToken(image, "bottomLeftRadius", "shape/corner/xs");
      await BindToken(image, "bottomRightRadius", "shape/corner/xs");
      await ApplyFill(image, "color/neutral/200", { r: 0.9, g: 0.9, b: 0.9 });
      item.appendChild(image);

      const textBlock = figma.createFrame();
      textBlock.name = 'text-block';
      textBlock.clipsContent = false;
      textBlock.layoutMode = 'VERTICAL';
      textBlock.primaryAxisSizingMode = 'AUTO';
      textBlock.counterAxisSizingMode = 'AUTO';
      textBlock.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(textBlock, "itemSpacing", "spacing/space/1");
      textBlock.fills = [];
      item.appendChild(textBlock);
      textBlock.layoutSizingHorizontal = 'FILL';
      textBlock.layoutSizingVertical = 'HUG';

      const heading = figma.createText();
      heading.name = 'heading';
      heading.characters = items[i].title;
      await ApplyTextStyle(heading, "B2 Regular");
      await ApplyFill(heading, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
      textBlock.appendChild(heading);
      heading.layoutSizingHorizontal = 'FILL';

      const meta = figma.createText();
      meta.name = 'meta';
      meta.characters = 'Size: ' + items[i].size + '\\nColor: ' + items[i].color;
      await ApplyTextStyle(meta, "Caption Regular");
      await ApplyFill(meta, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
      textBlock.appendChild(meta);
      meta.layoutSizingHorizontal = 'FILL';

      const controls = figma.createFrame();
      controls.name = 'controls';
      controls.clipsContent = false;
      controls.layoutMode = 'HORIZONTAL';
      controls.primaryAxisSizingMode = 'AUTO';
      controls.counterAxisSizingMode = 'AUTO';
      controls.counterAxisAlignItems = 'CENTER';
      controls.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
      await BindToken(controls, "itemSpacing", "spacing/space/1");
      controls.fills = [];
      item.appendChild(controls);

      try {
        const qtyInput = await CreateComponentInstance("TextInput/Size=md, Appearance=none, State=default, Monospaced=false");
        qtyInput.name = 'qty-input';
        ConfigureTextInput(qtyInput, { value: items[i].qty });
        controls.appendChild(qtyInput);
      } catch (e) {
        const qtyText = figma.createText();
        qtyText.name = 'qty-fallback';
        qtyText.characters = items[i].qty;
        await ApplyTextStyle(qtyText, "B3 Regular");
        await ApplyFill(qtyText, "color/neutral/600", { r: 0.4, g: 0.4, b: 0.4 });
        controls.appendChild(qtyText);
      }

      try {
        const trashIcon = await CreateIconInstance("trash-2");
        trashIcon.name = 'remove-icon';
        controls.appendChild(trashIcon);
        await styleIcon(trashIcon, "sizing/size/xs", "color/neutral/600", "border/width/medium");
      } catch (e) { /* icon missing -- skip */ }
    }

    const actions = figma.createFrame();
    actions.name = 'actions';
    actions.clipsContent = false;
    actions.layoutMode = 'HORIZONTAL';
    actions.primaryAxisSizingMode = 'AUTO';
    actions.counterAxisSizingMode = 'AUTO';
    actions.primaryAxisAlignItems = 'CENTER';
    actions.counterAxisAlignItems = 'CENTER';
    actions.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(actions, "itemSpacing", "spacing/space/2");
    actions.fills = [];
    panel.appendChild(actions);
    actions.layoutSizingHorizontal = 'FILL';
    actions.layoutSizingVertical = 'HUG';

    const viewCart = await CreateComponentInstance("Button");
    viewCart.name = 'view-cart-action';
    ConfigureButton(viewCart, { label: 'View my cart (2)', showLeadingIcon: false, showTrailingIcon: false });
    actions.appendChild(viewCart);

    const checkout = await CreateComponentInstance("Button");
    checkout.name = 'checkout-action';
    ConfigureButton(checkout, { label: 'Checkout', showLeadingIcon: false, showTrailingIcon: false });
    actions.appendChild(checkout);

    const continueLink = await CreateComponentInstance("Link");
    continueLink.name = 'continue-link';
    ConfigureLink(continueLink, { label: 'Continue shopping' });
    actions.appendChild(continueLink);

    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
