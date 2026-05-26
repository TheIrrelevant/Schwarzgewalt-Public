/**
 * @file ScrollIndicator component-set script generator for Tier 4
 * @module engine/step4/tier4/scroll-indicator-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-21T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change rewrite -- minimal scroll affordance: SCROLL text + vertical line, 3 states
 *
 * 1 axis: State (default/hovered/completed) = 3 variants.
 * Default: SCROLL label + short vertical line.
 * Hovered: SCROLL label + extended vertical line.
 * Completed: faded SCROLL label, no line.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'

function collectTokenNames(): string[] {
  return [
    'color-light',
    'neutral-700',
    'space-none',
    'space-2',
    'space-4',
    'space-8',
  ]
}

export function generateScrollIndicatorScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const STATES = ['default', 'hovered', 'completed'];
    const ORIENTATIONS = ['vertical', 'horizontal'];
    const LINE_HEIGHT_DEFAULT = 60;
    const LINE_HEIGHT_HOVERED = 120;
    const LINE_WIDTH = 2;

    function capitalize(s) {
      return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // Load fonts
    const overlineInfo = getStyleInfo('Overline Medium');
    await figma.loadFontAsync(overlineInfo.fontName);

    const components = [];
    let idx = 0;

    for (let oi = 0; oi < ORIENTATIONS.length; oi++) {
      const orientation = ORIENTATIONS[oi];
      const isHorizontal = orientation === 'horizontal';

      for (let si = 0; si < STATES.length; si++) {
        const state = STATES[si];
        const isCompleted = state === 'completed';
        const isHovered = state === 'hovered';

        const comp = makeComponent({
          name: 'Orientation=' + capitalize(orientation) + ', State=' + capitalize(state),
          layoutMode: isHorizontal ? 'HORIZONTAL' : 'VERTICAL',
          hugH: true,
          hugV: true,
          width: isHorizontal ? 160 : 80,
          height: isHorizontal ? 40 : 120,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          itemSpacing: 16,
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          noFill: true,
        });

        const col = idx % 3;
        const row = Math.floor(idx / 3);
        comp.x = col * 220;
        comp.y = row * 200;
        comp.clipsContent = false;
        bindSpacing(comp, 'itemSpacing', 'space-2');

      // SCROLL label
      const label = figma.createText();
      label.name = 'Label';
      comp.appendChild(label);
      label.textStyleId = overlineInfo.id;
      label.characters = 'SCROLL';
      label.textAlignHorizontal = 'CENTER';
      label.layoutSizingHorizontal = 'HUG';
      label.layoutSizingVertical = 'HUG';
      _n++;

      if (isCompleted) {
        // Faded text
        label.fills = [{ type: 'SOLID', color: { r: 0.41, g: 0.41, b: 0.42 } }];
        bindFill(label, 'neutral-700');
      } else {
        label.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
        bindFill(label, 'color-light');
      }

      // Line
      const lineLength = isCompleted ? 0 : (isHovered ? LINE_HEIGHT_HOVERED : LINE_HEIGHT_DEFAULT);
      const lengthToken = isCompleted ? 'space-none' : (isHovered ? 'space-8' : 'space-4');

      const line = figma.createRectangle();
      line.name = 'Line';
      comp.appendChild(line);

      if (isHorizontal) {
        line.resize(Math.max(lineLength, 1), LINE_WIDTH);
        line.layoutSizingHorizontal = 'FIXED';
        line.layoutSizingVertical = 'FIXED';
        bindSpacing(line, 'width', lengthToken);
      } else {
        line.resize(LINE_WIDTH, Math.max(lineLength, 1));
        line.layoutSizingHorizontal = 'FIXED';
        line.layoutSizingVertical = 'FIXED';
        bindSpacing(line, 'height', lengthToken);
      }

      line.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      bindFill(line, 'color-light');
      _n++;

      components.push(comp);
      idx++;
      }
    }

    // Combine as component set
    const set = combineVariants(components, 'ScrollIndicator');

    applyGrid(set, 3, 48);
    set.layoutSizingHorizontal = 'HUG';
    set.layoutSizingVertical = 'HUG';
    bindSpacing(set, 'paddingTop', 'space-4');
    bindSpacing(set, 'paddingRight', 'space-4');
    bindSpacing(set, 'paddingBottom', 'space-4');
    bindSpacing(set, 'paddingLeft', 'space-4');
    bindSpacing(set, 'itemSpacing', 'space-4');
    bindSpacing(set, 'counterAxisSpacing', 'space-4');

    return json.safe({ componentSetId: set.id, createdNodes: _n });
  `
}
