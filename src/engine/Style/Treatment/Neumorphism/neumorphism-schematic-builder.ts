/**
 * @file Applies neumorphism treatment to schematic pages
 * @module engine/Style/Treatment/Neumorphism/neumorphism-schematic-builder
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @description
 *   Discovers schematic frames across all pages and applies neumorphism:
 *   root frames get surface fill + raised effects, color swatch circles
 *   get inset effects, border preview boxes get fill removed + inset effects,
 *   and page backgrounds are set to surface color.
 * @last-updated 2026-04-19T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Extracted from neumorphism-component-builder into standalone module
 */

import type { CallUseFigma } from '../../../figma/use-figma-runner'

export interface SchematicTreatmentResult {
  readonly schematicFrames: number
  readonly colorCircles: number
  readonly borderBoxes: number
  readonly previewBoxes: number
}

function hexToFigmaRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '')
  return {
    r: parseInt(clean.substring(0, 2), 16) / 255,
    g: parseInt(clean.substring(2, 4), 16) / 255,
    b: parseInt(clean.substring(4, 6), 16) / 255,
  }
}

function generateSchematicTreatmentScript(
  surfaceRgb: { r: number; g: number; b: number },
): string {
  return `
    var allVars = figma.variables.getLocalVariables();
    var varMap = {};
    for (var i = 0; i < allVars.length; i++) {
      varMap[allVars[i].name] = allVars[i].id;
    }

    var surfaceRgb = ${JSON.stringify(surfaceRgb)};

    function getVarFloat(varId) {
      if (!varId) return 0;
      var v = figma.variables.getVariableById(varId);
      if (!v) return 0;
      var modeIds = Object.keys(v.valuesByMode);
      if (!modeIds.length) return 0;
      var val = v.valuesByMode[modeIds[0]];
      return typeof val === 'number' ? val : 0;
    }

    function getVarColor(varId) {
      if (!varId) return { r: 0, g: 0, b: 0, a: 0.1 };
      var v = figma.variables.getVariableById(varId);
      if (!v) return { r: 0, g: 0, b: 0, a: 0.1 };
      var modeIds = Object.keys(v.valuesByMode);
      if (!modeIds.length) return { r: 0, g: 0, b: 0, a: 0.1 };
      var val = v.valuesByMode[modeIds[0]];
      if (val && typeof val === 'object' && 'r' in val) return { r: val.r, g: val.g, b: val.b, a: val.a !== undefined ? val.a : 1 };
      if (val && typeof val === 'object' && 'id' in val) {
        var aliased = figma.variables.getVariableById(val.id);
        if (aliased) {
          var aModes = Object.keys(aliased.valuesByMode);
          if (aModes.length) {
            var aVal = aliased.valuesByMode[aModes[0]];
            if (aVal && typeof aVal === 'object' && 'r' in aVal) return { r: aVal.r, g: aVal.g, b: aVal.b, a: aVal.a !== undefined ? aVal.a : 1 };
          }
        }
      }
      return { r: 0, g: 0, b: 0, a: 0.1 };
    }

    function resolveVariable(varId) {
      if (!varId) return null;
      return figma.variables.getVariableById(varId);
    }

    function buildEffects(intensity, mode, depth) {
      var isRaised = mode === 'raised';
      var outerType = isRaised ? 'DROP_SHADOW' : 'INNER_SHADOW';
      var innerType = isRaised ? 'INNER_SHADOW' : 'DROP_SHADOW';
      var effects = [];
      for (var li = 0; li < 6; li++) {
        var tokenBase = 'neumorphism/' + intensity + '/' + mode + '/depth-' + depth + '/layer-' + li;
        var colorId = varMap[tokenBase + '/color'] || null;
        var oxId = varMap[tokenBase + '/offset-x'] || null;
        var oyId = varMap[tokenBase + '/offset-y'] || null;
        var blurId = varMap[tokenBase + '/blur'] || null;
        var color = getVarColor(colorId);
        var effectType = li < 4 ? outerType : innerType;
        var effect = {
          type: effectType, visible: true,
          color: { r: color.r, g: color.g, b: color.b, a: color.a },
          offset: { x: getVarFloat(oxId), y: getVarFloat(oyId) },
          radius: getVarFloat(blurId), spread: 0, blendMode: 'NORMAL',
        };
        var colorVar = resolveVariable(colorId);
        if (colorVar) effect = figma.variables.setBoundVariableForEffect(effect, 'color', colorVar);
        var blurVar = resolveVariable(blurId);
        if (blurVar) effect = figma.variables.setBoundVariableForEffect(effect, 'radius', blurVar);
        var oxVar = resolveVariable(oxId);
        if (oxVar) effect = figma.variables.setBoundVariableForEffect(effect, 'offsetX', oxVar);
        var oyVar = resolveVariable(oyId);
        if (oyVar) effect = figma.variables.setBoundVariableForEffect(effect, 'offsetY', oyVar);
        effects.push(effect);
      }
      return effects;
    }

    function bindSurface(node) {
      var surfaceVarId = varMap['surface'] || varMap['color/surface'] || varMap['color/utility/surface'];
      var paint = { type: 'SOLID', color: surfaceRgb, visible: true };
      var surfaceVar = resolveVariable(surfaceVarId);
      if (surfaceVar) paint = figma.variables.setBoundVariableForPaint(paint, 'color', surfaceVar);
      node.fills = [paint];
    }

    var raisedEffects = buildEffects('i10', 'raised', 2);
    var insetEffects = buildEffects('i10', 'inset', 1);

    var schematicFrames = 0;
    var colorCircles = 0;
    var borderBoxes = 0;
    var previewBoxes = 0;

    for (var pi = 0; pi < figma.root.children.length; pi++) {
      var page = figma.root.children[pi];
      if (page.children.length === 0) continue;

      for (var fi = 0; fi < page.children.length; fi++) {
        var frame = page.children[fi];
        if (frame.type !== 'FRAME') continue;
        if (!frame.name.toLowerCase().includes('schematic')) continue;

        // Root frame: surface fill + raised
        bindSurface(frame);
        frame.effects = raisedEffects;
        if ('clipsContent' in frame) frame.clipsContent = false;
        schematicFrames++;

        // Page background: surface RGB
        page.backgrounds = [{ type: 'SOLID', visible: true, opacity: 1, blendMode: 'NORMAL', color: surfaceRgb }];

        // Find Color -- and Box -- nodes
        var queue = [frame];
        while (queue.length > 0) {
          var current = queue.shift();
          if (!('children' in current)) continue;
          for (var ci = 0; ci < current.children.length; ci++) {
            var child = current.children[ci];
            if (child.name && child.name.startsWith('Color -- ')) {
              child.effects = insetEffects;
              colorCircles++;
            } else if (child.name && child.name.startsWith('Box -- ')) {
              child.effects = insetEffects;
              borderBoxes++;
            } else if (child.name && child.name.startsWith('Preview -- ')) {
              bindSurface(child);
              previewBoxes++;
            }
            if ('children' in child) queue.push(child);
          }
        }
      }
    }

    return json.safe({ schematicFrames, colorCircles, borderBoxes, previewBoxes });
  `
}

export async function applyNeumorphismToSchematics(
  callUseFigma: CallUseFigma,
  surfaceColor: string,
  onProgress?: (message: string) => void,
): Promise<SchematicTreatmentResult> {
  const report = (msg: string) => onProgress?.(msg)
  const surfaceRgb = hexToFigmaRgb(surfaceColor)

  report('Applying neumorphism to schematics...')
  const result = await callUseFigma(
    generateSchematicTreatmentScript(surfaceRgb),
    'Apply neumorphism treatment to schematic pages',
  ) as SchematicTreatmentResult

  report(`Schematics done: ${result.schematicFrames} frames, ${result.colorCircles} circles, ${result.borderBoxes} boxes, ${result.previewBoxes} previews.`)
  return result
}
