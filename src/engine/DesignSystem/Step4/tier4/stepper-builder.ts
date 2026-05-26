/**
 * @file Stepper composite component-set script generator for Tier 4
 * @module engine/step4/tier4/stepper-builder
 * @category engine
 * @depends engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generator
 *
 * Reads token mapping from Library/Component Tokens/Tier-4/stepper-tokens.json.
 * Composite: resolves Button (subtle) dependency for step labels.
 * 3 Progress variants (start/middle/end) x 5 steps each.
 * Indicator: current=info-500 filled, visited=neutral-500 filled, unvisited=neutral-700 stroke-only.
 * Connector lines between indicators colored by next step state.
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { componentPreamble, buildTokenPathMap } from '../../../figma/component-script-utils'
import stepperTokensJson from '../../../../../Library/Component Tokens/Tier-4/stepper-tokens.json'

interface StepperTokenMap {
  readonly componentKey: string
  readonly aliases: Record<string, string>
  readonly variants: Record<string, { steps: Record<string, string> }>
}

const stepperTokens = stepperTokensJson as unknown as StepperTokenMap

function collectTokenNames(): string[] {
  const tokens = new Set<string>()
  for (const key of Object.keys(stepperTokens.aliases)) {
    tokens.add(key)
  }
  tokens.add('space-2')
  tokens.add('space-4')
  tokens.add('border-width-medium')
  return [...tokens]
}

export function generateStepperScript(_anatomy: LibraryComponentAnatomy): string {
  const tokenPathMap = buildTokenPathMap(collectTokenNames())

  return `
    ${componentPreamble(tokenPathMap)}

    const PROGRESS_VARIANTS = ['start', 'middle', 'end'];
    const STEP_COUNT = 5;
    const INDICATOR_SIZE = 24;
    const CONNECTOR_WIDTH = 40;
    const CONNECTOR_HEIGHT = 2;

    const STEP_STATES = ${JSON.stringify({
      start:  ['current', 'unvisited', 'unvisited', 'unvisited', 'unvisited'],
      middle: ['visited', 'visited', 'current', 'unvisited', 'unvisited'],
      end:    ['visited', 'visited', 'visited', 'visited', 'current'],
    })};

    const INDICATOR_FILL_TOKEN = {
      current: 'stepper/indicator/current',
      visited: 'stepper/indicator/visited',
      unvisited: 'stepper/indicator/unvisited',
    };

    const CONNECTOR_TOKEN = {
      visited: 'stepper/connector/visited',
      unvisited: 'stepper/connector/unvisited',
    };

    // Phase 0: Resolve Button (subtle) dependency
    const buttonSet = findComponentSet('Button');
    const BUTTON_STATE_MAP = { current: 'active', visited: 'default', unvisited: 'disabled' };
    const buttonByState = {};

    if (buttonSet) {
      for (const stepState of ['current', 'visited', 'unvisited']) {
        const btnState = BUTTON_STATE_MAP[stepState];
        for (const child of buttonSet.children) {
          if (child.type !== 'COMPONENT') continue;
          const name = child.name || '';
          if (name.includes('Appearance=subtle') && name.includes('Size=sm') && name.includes('State=' + btnState)) {
            buttonByState[stepState] = child;
            break;
          }
        }
      }
    }

    const components = [];

    for (let pi = 0; pi < PROGRESS_VARIANTS.length; pi++) {
      const progress = PROGRESS_VARIANTS[pi];
      const states = STEP_STATES[progress];
      const capProgress = progress.charAt(0).toUpperCase() + progress.slice(1);

      // Root component — horizontal layout
      const comp = makeComponent({
        name: 'Progress=' + capProgress,
        layoutMode: 'HORIZONTAL',
        hugH: true,
        hugV: true,
        width: 600,
        height: 80,
        paddingTop: 0,
        paddingRight: 0,
        paddingBottom: 0,
        paddingLeft: 0,
        itemSpacing: 0,
        primaryAxisAlignItems: 'CENTER',
        counterAxisAlignItems: 'MIN',
        noFill: true,
      });
      comp.x = 0;
      comp.y = pi * 120;
      comp.clipsContent = false;

      for (let i = 0; i < STEP_COUNT; i++) {
        const state = states[i];
        const isFirst = i === 0;
        const isLast = i === STEP_COUNT - 1;

        // StepUnit: vertical, center-aligned
        const stepUnit = makeFrame({
          parent: comp,
          name: 'Step ' + (i + 1),
          width: 120,
          height: 60,
          layoutMode: 'VERTICAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          itemSpacing: 8,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          noFill: true,
        });
        stepUnit.clipsContent = false;
        stepUnit.layoutSizingHorizontal = 'HUG';
        stepUnit.layoutSizingVertical = 'HUG';
        bindSpacing(stepUnit, 'itemSpacing', 'space-2');

        // IndicatorRow: horizontal
        const indicatorRow = makeFrame({
          parent: stepUnit,
          name: 'IndicatorRow',
          width: 120,
          height: INDICATOR_SIZE,
          layoutMode: 'HORIZONTAL',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          itemSpacing: 0,
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 0,
          paddingLeft: 0,
          noFill: true,
        });
        indicatorRow.clipsContent = false;
        indicatorRow.layoutSizingHorizontal = 'HUG';
        indicatorRow.layoutSizingVertical = 'HUG';

        // ConnectorLeft (skip for first step)
        if (!isFirst) {
          const nextState = states[i];
          const connToken = (nextState === 'unvisited') ? CONNECTOR_TOKEN.unvisited : CONNECTOR_TOKEN.visited;
          const connLeft = makeRect({
            parent: indicatorRow,
            name: 'ConnectorLeft',
            width: CONNECTOR_WIDTH,
            height: CONNECTOR_HEIGHT,
          });
          connLeft.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
          bindFill(connLeft, connToken);
          connLeft.layoutSizingHorizontal = 'FIXED';
          connLeft.layoutSizingVertical = 'FIXED';
        }

        // Indicator (ellipse)
        const indicator = figma.createEllipse();
        indicator.name = 'Indicator';
        indicatorRow.appendChild(indicator);
        indicator.resize(INDICATOR_SIZE, INDICATOR_SIZE);
        indicator.layoutSizingHorizontal = 'FIXED';
        indicator.layoutSizingVertical = 'FIXED';
        _n++;

        if (state === 'unvisited') {
          // Stroke-only for unvisited
          indicator.fills = [];
          indicator.strokes = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
          indicator.strokeWeight = 2;
          bindStroke(indicator, INDICATOR_FILL_TOKEN[state]);
        } else {
          // Filled for current/visited
          indicator.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
          bindFill(indicator, INDICATOR_FILL_TOKEN[state]);
        }

        // ConnectorRight (skip for last step)
        if (!isLast) {
          const nextStepState = states[i + 1];
          const connToken = (nextStepState === 'unvisited') ? CONNECTOR_TOKEN.unvisited : CONNECTOR_TOKEN.visited;
          const connRight = makeRect({
            parent: indicatorRow,
            name: 'ConnectorRight',
            width: CONNECTOR_WIDTH,
            height: CONNECTOR_HEIGHT,
          });
          connRight.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
          bindFill(connRight, connToken);
          connRight.layoutSizingHorizontal = 'FIXED';
          connRight.layoutSizingVertical = 'FIXED';
        }

        // Label: Button (subtle) instance
        const btnVariant = buttonByState[state];
        if (btnVariant) {
          const btnInst = makeInstance(btnVariant, stepUnit);
          btnInst.name = 'Step' + (i + 1) + 'Label';
          // Set button label text
          const textChildren = btnInst.findAll(function(n) { return n.type === 'TEXT'; });
          if (textChildren.length > 0) {
            await figma.loadFontAsync(textChildren[0].fontName);
            textChildren[0].characters = 'Step ' + (i + 1);
          }
          // Hide leading/trailing icons
          if (buttonSet) {
            const propDefs = buttonSet.componentPropertyDefinitions || {};
            const hideProps = {};
            for (const [key, def] of Object.entries(propDefs)) {
              if (def.type === 'BOOLEAN' && (key.toLowerCase().includes('leading') || key.toLowerCase().includes('trailing'))) {
                hideProps[key] = false;
              }
            }
            if (Object.keys(hideProps).length > 0) {
              try { btnInst.setProperties(hideProps); } catch(e) {}
            }
          }
        }
      }

      components.push(comp);
    }

    // Combine as component set
    const set = combineVariants(components, 'Stepper');

    // GRID layout with space-4 token binding
    applyGrid(set, 1, 32);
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
