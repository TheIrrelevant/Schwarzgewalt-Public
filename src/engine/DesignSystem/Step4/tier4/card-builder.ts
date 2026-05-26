/**
 * @file Card composite component-set script generator for Tier 4
 * @module engine/step4/tier4/card-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-21T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change rebuild from manual Figma reference -- edge-to-edge media, content padding, dual action
 *
 * Single Card component (not a component set).
 * Root: FIXED 360 width, HUG height, no padding, media full-bleed.
 * Content frame holds padding (space-2). Title group: Heading (H4) + Subtitle.
 * Dual action row: ACT1 + ACT2 Button instances.
 * Properties: Heading, Secondary Text, Description Text plus Media, Description, Action, Primary Action,
 * Secondary Action booleans.
 * DROP_SHADOW elevation on root. Stroke neutral-600 with border/width/medium.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

function collectTokenNames(): string[] {
  return [
    'neutral-200',
    'neutral-600',
    'neutral-700',
    'color-dark',
    'space-1',
    'space-2',
    'corner-lg',
    'corner-md',
    'border-width-medium',
    'elevation/2/blur',
    'elevation/2/offset-x',
    'elevation/2/offset-y',
    'elevation/2/spread',
    'elevation/2/color',
  ]
}

export function generateCardScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    // Load fonts
    const h4Info = getStyleInfo('H4 Headline');
    const subtitleInfo = getStyleInfo('Subtitle');
    const b2Info = getStyleInfo('B2 Regular');
    await figma.loadFontAsync(h4Info.fontName);
    await figma.loadFontAsync(subtitleInfo.fontName);
    await figma.loadFontAsync(b2Info.fontName);

    // Root component -- VERTICAL, FIXED 360, HUG height, NO padding
    const comp = makeComponent({
      name: 'Card',
      layoutMode: 'VERTICAL',
      hugV: true,
      width: 360,
      height: 496,
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      itemSpacing: 16,
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN',
      cornerRadius: 12,
    });
    comp.layoutSizingHorizontal = 'FIXED';
    comp.clipsContent = false;

    // Root fill -- neutral-200
    comp.fills = [{ type: 'SOLID', color: { r: 0.86, g: 0.86, b: 0.86 } }];
    bindFill(comp, 'neutral-200');

    // Root corner radius
    bindCornerRadius(comp, 'corner-lg');

    // Root item spacing
    bindSpacing(comp, 'itemSpacing', 'space-2');

    // No stroke -- treatment handles borders

    // Root effect -- elevation-2 token binding
    comp.effects = [{
      type: 'DROP_SHADOW',
      visible: true,
      blendMode: 'NORMAL',
      radius: 8,
      offset: { x: 0, y: 4 },
      spread: 0,
      color: { r: 0, g: 0, b: 0, a: 0.2 },
    }];
    try { bindEffectProp(comp, 0, 'radius', 'elevation/2/blur'); } catch(e) {}
    try { bindEffectProp(comp, 0, 'offsetX', 'elevation/2/offset-x'); } catch(e) {}
    try { bindEffectProp(comp, 0, 'offsetY', 'elevation/2/offset-y'); } catch(e) {}
    try { bindEffectProp(comp, 0, 'spread', 'elevation/2/spread'); } catch(e) {}
    try { bindEffectProp(comp, 0, 'color', 'elevation/2/color'); } catch(e) {}

    // -- Media frame -- FIXED 360x280, IMAGE placeholder, edge-to-edge
    const media = makeFrame({
      parent: comp,
      name: 'Media',
      width: 360,
      height: 280,
      layoutMode: 'HORIZONTAL',
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'MIN',
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      itemSpacing: 0,
    });
    media.layoutSizingHorizontal = 'FILL';
    media.layoutSizingVertical = 'FIXED';
    // 1x1 gray PNG placeholder -- enables image swap in instances
    const placeholderB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mO8fvP/fwYACwsC/s3FlIAAAAAASUVORK5CYII=';
    const placeholderBytes = figma.base64Decode(placeholderB64);
    const placeholderImage = figma.createImage(placeholderBytes);
    media.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: placeholderImage.hash }];
    media.cornerRadius = 8;
    bindCornerRadius(media, 'corner-md');

    // -- Content frame -- HUG x HUG, padding space-2, gap space-1
    const content = makeFrame({
      parent: comp,
      name: 'Content',
      width: 328,
      height: 200,
      layoutMode: 'VERTICAL',
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN',
      paddingTop: 16,
      paddingRight: 16,
      paddingBottom: 16,
      paddingLeft: 16,
      itemSpacing: 8,
      noFill: true,
    });
    content.layoutSizingHorizontal = 'FILL';
    content.layoutSizingVertical = 'HUG';
    bindSpacing(content, 'paddingTop', 'space-2');
    bindSpacing(content, 'paddingRight', 'space-2');
    bindSpacing(content, 'paddingBottom', 'space-2');
    bindSpacing(content, 'paddingLeft', 'space-2');
    bindSpacing(content, 'itemSpacing', 'space-1');

    // Title group -- Heading + Secondary text, gap 0
    const title = makeFrame({
      parent: content,
      name: 'Title',
      width: 200,
      height: 60,
      layoutMode: 'VERTICAL',
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN',
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      itemSpacing: 0,
      noFill: true,
    });
    title.layoutSizingHorizontal = 'HUG';
    title.layoutSizingVertical = 'HUG';

    // Heading -- H4 Headline, color/utility/dark
    const heading = figma.createText();
    heading.name = 'Heading';
    title.appendChild(heading);
    heading.textStyleId = h4Info.id;
    heading.characters = 'Card Title';
    heading.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
    heading.textAlignHorizontal = 'LEFT';
    heading.layoutSizingHorizontal = 'HUG';
    heading.layoutSizingVertical = 'HUG';
    bindFill(heading, 'color-dark');
    _n++;

    // Secondary text -- Subtitle style, neutral/600
    const subtitle = figma.createText();
    subtitle.name = 'Secondary text';
    title.appendChild(subtitle);
    subtitle.textStyleId = subtitleInfo.id;
    subtitle.characters = 'Secondary text';
    subtitle.fills = [{ type: 'SOLID', color: { r: 0.53, g: 0.53, b: 0.55 } }];
    subtitle.textAlignHorizontal = 'LEFT';
    subtitle.layoutSizingHorizontal = 'HUG';
    subtitle.layoutSizingVertical = 'HUG';
    bindFill(subtitle, 'neutral-600');
    _n++;

    // Description frame
    const descFrame = makeFrame({
      parent: content,
      name: 'Description',
      width: 323,
      height: 52,
      layoutMode: 'HORIZONTAL',
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      itemSpacing: 0,
      noFill: true,
    });
    descFrame.layoutSizingHorizontal = 'FILL';
    descFrame.layoutSizingVertical = 'HUG';

    const descText = figma.createText();
    descText.name = 'Description';
    descFrame.appendChild(descText);
    descText.textStyleId = b2Info.id;
    descText.characters = 'Greyhound divisively hello coldly wonderfully marginally far upon excluding.';
    descText.fills = [{ type: 'SOLID', color: { r: 0.41, g: 0.41, b: 0.42 } }];
    descText.textAlignHorizontal = 'LEFT';
    descText.layoutSizingHorizontal = 'FILL';
    descText.layoutSizingVertical = 'HUG';
    bindFill(descText, 'neutral-700');
    _n++;

    // ActionRow -- dual actions, gap space-1
    const actionRow = makeFrame({
      parent: content,
      name: 'ActionRow',
      width: 156,
      height: 37,
      layoutMode: 'HORIZONTAL',
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      itemSpacing: 8,
      noFill: true,
    });
    actionRow.layoutSizingHorizontal = 'HUG';
    actionRow.layoutSizingVertical = 'HUG';
    bindSpacing(actionRow, 'itemSpacing', 'space-1');

    // ACT1 slot
    const act1Frame = makeFrame({
      parent: actionRow,
      name: 'Card ACT1',
      width: 74,
      height: 37,
      layoutMode: 'HORIZONTAL',
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
      paddingTop: 8,
      paddingRight: 16,
      paddingBottom: 8,
      paddingLeft: 16,
      itemSpacing: 0,
      cornerRadius: 8,
    });
    act1Frame.layoutSizingHorizontal = 'HUG';
    act1Frame.layoutSizingVertical = 'HUG';
    act1Frame.fills = [{ type: 'SOLID', color: { r: 0.66, g: 0.66, b: 0.68 } }];
    bindFill(act1Frame, 'neutral-600');
    bindSpacing(act1Frame, 'paddingTop', 'space-1');
    bindSpacing(act1Frame, 'paddingRight', 'space-2');
    bindSpacing(act1Frame, 'paddingBottom', 'space-1');
    bindSpacing(act1Frame, 'paddingLeft', 'space-2');
    bindCornerRadius(act1Frame, 'corner-md');

    const btn1Label = figma.createText();
    btn1Label.name = 'Primary Action Label';
    act1Frame.appendChild(btn1Label);
    btn1Label.textStyleId = b2Info.id;
    btn1Label.characters = 'Learn more';
    btn1Label.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
    btn1Label.textAlignHorizontal = 'CENTER';
    btn1Label.layoutSizingHorizontal = 'HUG';
    btn1Label.layoutSizingVertical = 'HUG';

    // ACT2 slot
    const act2Frame = makeFrame({
      parent: actionRow,
      name: 'Card ACT2',
      width: 74,
      height: 37,
      layoutMode: 'HORIZONTAL',
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
      paddingTop: 8,
      paddingRight: 16,
      paddingBottom: 8,
      paddingLeft: 16,
      itemSpacing: 0,
      cornerRadius: 8,
    });
    act2Frame.layoutSizingHorizontal = 'HUG';
    act2Frame.layoutSizingVertical = 'HUG';
    act2Frame.fills = [{ type: 'SOLID', color: { r: 0.66, g: 0.66, b: 0.68 } }];
    bindFill(act2Frame, 'neutral-600');
    bindSpacing(act2Frame, 'paddingTop', 'space-1');
    bindSpacing(act2Frame, 'paddingRight', 'space-2');
    bindSpacing(act2Frame, 'paddingBottom', 'space-1');
    bindSpacing(act2Frame, 'paddingLeft', 'space-2');
    bindCornerRadius(act2Frame, 'corner-md');

    const btn2Label = figma.createText();
    btn2Label.name = 'Secondary Action Label';
    act2Frame.appendChild(btn2Label);
    btn2Label.textStyleId = b2Info.id;
    btn2Label.characters = 'Details';
    btn2Label.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
    btn2Label.textAlignHorizontal = 'CENTER';
    btn2Label.layoutSizingHorizontal = 'HUG';
    btn2Label.layoutSizingVertical = 'HUG';

    // -- Component properties: text content + slot booleans --
    const headingPropId = addProperty(comp, 'Heading', 'TEXT', 'Card Title');
    const secondaryTextPropId = addProperty(comp, 'Secondary Text', 'TEXT', 'Secondary text');
    const descriptionTextPropId = addProperty(
      comp,
      'Description Text',
      'TEXT',
      'Greyhound divisively hello coldly wonderfully marginally far upon excluding.'
    );
    const primaryActionTextPropId = addProperty(comp, 'Primary Action Text', 'TEXT', 'Learn more');
    const secondaryActionTextPropId = addProperty(comp, 'Secondary Action Text', 'TEXT', 'Details');
    const showMediaPropId = addProperty(comp, 'Media', 'BOOLEAN', true);
    const showDescPropId = addProperty(comp, 'Description', 'BOOLEAN', true);
    const showActionPropId = addProperty(comp, 'Action', 'BOOLEAN', true);
    const showPrimaryActionPropId = addProperty(comp, 'Primary Action', 'BOOLEAN', true);
    const showSecondaryActionPropId = addProperty(comp, 'Secondary Action', 'BOOLEAN', true);

    // Bind text content
    setReference(heading, 'characters', headingPropId);
    setReference(subtitle, 'characters', secondaryTextPropId);
    setReference(descText, 'characters', descriptionTextPropId);
    setReference(btn1Label, 'characters', primaryActionTextPropId);
    setReference(btn2Label, 'characters', secondaryActionTextPropId);

    // Bind visibility
    for (const child of comp.children) {
      if (child.name === 'Media') {
        setReference(child, 'visible', showMediaPropId);
      }
    }
    for (const child of content.children) {
      if (child.name === 'Description') {
        setReference(child, 'visible', showDescPropId);
      }
      if (child.name === 'ActionRow') {
        setReference(child, 'visible', showActionPropId);
      }
    }
    setReference(act1Frame, 'visible', showPrimaryActionPropId);
    setReference(act2Frame, 'visible', showSecondaryActionPropId);

    return json.safe({ componentSetId: comp.id, createdNodes: _n });
  `
}
