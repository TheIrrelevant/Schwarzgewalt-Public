/**
 * @file cart-03.ts
 * @description Schwarzgewalt Cart-03 -- full-page cart with header, three line items with qty/remove, totals summary and checkout
 * @category Cart
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/carts/3.html (MIT) -- https://github.com/markmead/hyperui
 */
export function buildCart03(rootFrameId: string): string {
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
    section.name = 'cart-03';
    section.clipsContent = false;
    section.resize(ResolveTokenValue("grid/device/desktop", 1440), 1);
    await BindToken(section, "width", "grid/device/desktop");
    section.layoutMode = 'VERTICAL';
    section.primaryAxisSizingMode = 'AUTO';
    section.counterAxisSizingMode = 'FIXED';
    section.primaryAxisAlignItems = 'CENTER';
    section.counterAxisAlignItems = 'CENTER';
    section.paddingTop = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "paddingTop", "spacing/space/6");
    section.paddingBottom = ResolveTokenValue("spacing/space/6", 48);
    await BindToken(section, "paddingBottom", "spacing/space/6");
    // outer pad = (1440 - max-w-3xl=768) / 2
    section.paddingLeft = 336;
    section.paddingRight = 336;
    section.itemSpacing = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(section, "itemSpacing", "spacing/space/4");
    await ApplyFill(section, "color/utility/background", { r: 1, g: 1, b: 1 });
    section.y = maxY + 100;
    root.appendChild(section);

    const header = figma.createFrame();
    header.name = 'header';
    header.clipsContent = false;
    header.layoutMode = 'VERTICAL';
    header.primaryAxisSizingMode = 'AUTO';
    header.counterAxisSizingMode = 'AUTO';
    header.counterAxisAlignItems = 'CENTER';
    header.fills = [];
    section.appendChild(header);
    header.layoutSizingHorizontal = 'FILL';
    header.layoutSizingVertical = 'HUG';

    const title = figma.createText();
    title.name = 'heading';
    title.characters = 'Your Cart';
    await ApplyTextStyle(title, "H3 Headline");
    await ApplyFill(title, "color/color-dark", { r: 0.13, g: 0.13, b: 0.13 });
    title.textAlignHorizontal = 'CENTER';
    header.appendChild(title);
    title.layoutSizingHorizontal = 'FILL';

    const list = figma.createFrame();
    list.name = 'list';
    list.clipsContent = false;
    list.layoutMode = 'VERTICAL';
    list.primaryAxisSizingMode = 'AUTO';
    list.counterAxisSizingMode = 'AUTO';
    list.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(list, "itemSpacing", "spacing/space/2");
    list.fills = [];
    section.appendChild(list);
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

    const totalsBlock = figma.createFrame();
    totalsBlock.name = 'totals-block';
    totalsBlock.clipsContent = false;
    totalsBlock.layoutMode = 'VERTICAL';
    totalsBlock.primaryAxisSizingMode = 'AUTO';
    totalsBlock.counterAxisSizingMode = 'AUTO';
    totalsBlock.counterAxisAlignItems = 'MAX';
    totalsBlock.itemSpacing = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(totalsBlock, "itemSpacing", "spacing/space/2");
    totalsBlock.paddingTop = ResolveTokenValue("spacing/space/4", 32);
    await BindToken(totalsBlock, "paddingTop", "spacing/space/4");
    totalsBlock.strokes = [{ type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9 } }];
    totalsBlock.strokeWeight = ResolveTokenValue("border/width/thin", 1);
    totalsBlock.strokeTopWeight = ResolveTokenValue("border/width/thin", 1);
    totalsBlock.strokeBottomWeight = 0;
    totalsBlock.strokeLeftWeight = 0;
    totalsBlock.strokeRightWeight = 0;
    await BindStrokeColor(totalsBlock, "color/utility/outline");
    totalsBlock.fills = [];
    section.appendChild(totalsBlock);
    totalsBlock.layoutSizingHorizontal = 'FILL';
    totalsBlock.layoutSizingVertical = 'HUG';

    const totalsList = figma.createFrame();
    totalsList.name = 'totals-list';
    totalsList.clipsContent = false;
    totalsList.layoutMode = 'VERTICAL';
    totalsList.primaryAxisSizingMode = 'AUTO';
    totalsList.counterAxisSizingMode = 'FIXED';
    totalsList.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(totalsList, "itemSpacing", "spacing/space/1");
    totalsList.fills = [];
    totalsBlock.appendChild(totalsList);
    totalsList.resize(384, 1);
    totalsList.layoutSizingHorizontal = 'FIXED';
    totalsList.layoutSizingVertical = 'HUG';

    const totals = [
      ['Subtotal', '£250'],
      ['VAT', '£25'],
      ['Discount', '-£20'],
      ['Total', '£200'],
    ];
    for (let i = 0; i < totals.length; i++) {
      const row = figma.createFrame();
      row.name = 'totals-row-' + (i + 1);
      row.clipsContent = false;
      row.layoutMode = 'HORIZONTAL';
      row.primaryAxisSizingMode = 'AUTO';
      row.counterAxisSizingMode = 'AUTO';
      row.primaryAxisAlignItems = 'SPACE_BETWEEN';
      row.counterAxisAlignItems = 'CENTER';
      row.fills = [];
      totalsList.appendChild(row);
      row.layoutSizingHorizontal = 'FILL';
      row.layoutSizingVertical = 'HUG';

      const dt = figma.createText();
      dt.name = 'totals-label';
      dt.characters = totals[i][0];
      await ApplyTextStyle(dt, i === totals.length - 1 ? "Subtitle" : "B2 Regular");
      await ApplyFill(dt, "color/neutral/900", { r: 0.25, g: 0.25, b: 0.25 });
      row.appendChild(dt);

      const dd = figma.createText();
      dd.name = 'totals-value';
      dd.characters = totals[i][1];
      await ApplyTextStyle(dd, i === totals.length - 1 ? "Subtitle" : "B2 Regular");
      await ApplyFill(dd, "color/neutral/900", { r: 0.25, g: 0.25, b: 0.25 });
      row.appendChild(dd);
    }

    const discountBadge = figma.createFrame();
    discountBadge.name = 'discount-badge';
    discountBadge.clipsContent = false;
    discountBadge.layoutMode = 'HORIZONTAL';
    discountBadge.primaryAxisSizingMode = 'AUTO';
    discountBadge.counterAxisSizingMode = 'AUTO';
    discountBadge.counterAxisAlignItems = 'CENTER';
    discountBadge.itemSpacing = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(discountBadge, "itemSpacing", "spacing/space/1");
    discountBadge.paddingTop = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(discountBadge, "paddingTop", "spacing/space/1");
    discountBadge.paddingBottom = ResolveTokenValue("spacing/space/1", 8);
    await BindToken(discountBadge, "paddingBottom", "spacing/space/1");
    discountBadge.paddingLeft = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(discountBadge, "paddingLeft", "spacing/space/2");
    discountBadge.paddingRight = ResolveTokenValue("spacing/space/2", 16);
    await BindToken(discountBadge, "paddingRight", "spacing/space/2");
    await BindToken(discountBadge, "topLeftRadius", "shape/corner/full");
    await BindToken(discountBadge, "topRightRadius", "shape/corner/full");
    await BindToken(discountBadge, "bottomLeftRadius", "shape/corner/full");
    await BindToken(discountBadge, "bottomRightRadius", "shape/corner/full");
    await ApplyFill(discountBadge, "color/primary/100", { r: 0.93, g: 0.91, b: 0.99 });
    totalsBlock.appendChild(discountBadge);

    try {
      const ticketIcon = await CreateIconInstance("ticket-percent");
      ticketIcon.name = 'discount-icon';
      discountBadge.appendChild(ticketIcon);
      await styleIcon(ticketIcon, "sizing/size/xs", "color/primary/600", "border/width/medium");
    } catch (e) { /* icon missing -- skip */ }

    const discountLabel = figma.createText();
    discountLabel.name = 'discount-label';
    discountLabel.characters = '2 Discounts Applied';
    await ApplyTextStyle(discountLabel, "Caption Regular");
    await ApplyFill(discountLabel, "color/primary/600", { r: 0.11, g: 0.11, b: 0.11 });
    discountBadge.appendChild(discountLabel);

    const checkoutRow = figma.createFrame();
    checkoutRow.name = 'checkout-row';
    checkoutRow.clipsContent = false;
    checkoutRow.layoutMode = 'HORIZONTAL';
    checkoutRow.primaryAxisSizingMode = 'AUTO';
    checkoutRow.counterAxisSizingMode = 'AUTO';
    checkoutRow.primaryAxisAlignItems = 'MAX';
    checkoutRow.fills = [];
    totalsBlock.appendChild(checkoutRow);
    checkoutRow.layoutSizingHorizontal = 'FILL';
    checkoutRow.layoutSizingVertical = 'HUG';

    const checkout = await CreateComponentInstance("Button/Size=md, Appearance=primary, Outline=false, State=default");
    checkout.name = 'checkout-action';
    ConfigureButton(checkout, { label: 'Checkout', showLeadingIcon: false, showTrailingIcon: true });
    checkoutRow.appendChild(checkout);

    return JSON.stringify({ id: section.id, name: section.name });
  `;
}
