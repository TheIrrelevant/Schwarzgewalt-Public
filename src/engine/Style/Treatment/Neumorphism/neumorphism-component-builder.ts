/**
 * @file Applies neumorphism 6-layer effect stack to all component variants
 * @module engine/Style/Treatment/Neumorphism/neumorphism-component-builder
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @description
 *   Discovers component sets, matches them to surfaceRole-based recipes,
 *   and applies the 6-layer neumorphism effect stack per variant via
 *   single use_figma calls. Supports componentOverrides (carrier node targeting),
 *   sizeOverrides (intensity scaling), appearanceOverrides, and extended state
 *   resolution (selected, checked, invalid, readonly, etc.).
 * @last-updated 2026-04-18T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 5 — recipe feedback: componentOverrides, semanticCarrier, sizeOverrides, extended states
 */

import type { CallUseFigma } from '../../../figma/use-figma-runner'
import type { TreatmentResult } from '../types'

// ── Recipe Types ─────────────────────────────────────────────────

interface RecipeState {
  readonly mode?: string
  readonly depth?: number
  readonly action?: string
  readonly opacity?: number
  readonly focusRing?: boolean
}

interface DualCarrier {
  readonly trackNode: string
  readonly thumbNode: string
  readonly trackMode: string
  readonly thumbMode: string
  readonly intensity?: string
  readonly trackDepth?: number
  readonly thumbDepth?: number
  readonly trackMaterial?: string
  readonly thumbMaterial?: string
  readonly fillNode?: string
  readonly fillMaterial?: string
}

interface ComponentOverride {
  readonly rootFillPolicy?: string
  readonly semanticCarrier?: string
  readonly rootRole?: string
  readonly dualCarrier?: DualCarrier
  readonly carrierModeByChecked?: Readonly<Record<string, string>>
  readonly stepperIndicatorLogic?: boolean
  readonly tabItemLogic?: boolean
  readonly surfaceFillNodes?: readonly string[]
  readonly baseState?: RecipeState
  readonly skipNodes?: readonly string[]
}

interface SizeOverride {
  readonly intensity?: string
  readonly depth?: number
  readonly intensityScale?: number
}

interface NeumorphismRecipe {
  readonly surfaceRole: string
  readonly appliesTo: readonly string[]
  readonly effectStack: string
  readonly intensity?: string
  readonly baseState: RecipeState
  readonly stateOverrides: Readonly<Record<string, RecipeState>>
  readonly componentOverrides?: Readonly<Record<string, ComponentOverride>>
  readonly sizeOverrides?: Readonly<Record<string, SizeOverride>>
  readonly carrierOverrides?: Readonly<Record<string, string>>
}

// ── Recipe Data ──────────────────────────────────────────────────

const RECIPES: readonly NeumorphismRecipe[] = [
  {
    surfaceRole: 'none',
    appliesTo: ['divider', 'progress_bar', 'skeleton', 'spinner', 'link', 'breadcrumb', 'scroll_indicator'],
    effectStack: 'none',
    baseState: { action: 'skip' },
    stateOverrides: {},
  },
  {
    surfaceRole: 'inline',
    appliesTo: ['badge', 'tag', 'avatar', 'avatar_group'],
    effectStack: '6-layer',
    intensity: 'i10',
    baseState: { mode: 'raised', depth: 1 },
    stateOverrides: {
      hover: { mode: 'raised', depth: 2 },
      active: { mode: 'inset', depth: 1 },
      focused: { mode: 'raised', depth: 1, focusRing: true },
      disabled: { action: 'skip', opacity: 0.4 },
    },
    sizeOverrides: {
      sm: { intensityScale: 0.7 },
      md: { intensityScale: 1.0 },
      lg: { intensityScale: 1.3 },
    },
    componentOverrides: {
      avatar_group: { rootFillPolicy: 'none', semanticCarrier: 'childAvatar', surfaceFillNodes: ['MoreIndicator'] },
    },
  },
  {
    surfaceRole: 'control',
    appliesTo: [
      'button', 'icon_button', 'toggle_button', 'switch', 'checkbox',
      'radio', 'range', 'tabs', 'pagination', 'stepper',
      'text_input', 'password_input', 'text_area', 'select',
    ],
    effectStack: '6-layer',
    intensity: 'i10',
    baseState: { mode: 'raised', depth: 2 },
    stateOverrides: {
      hover: { mode: 'raised', depth: 3 },
      active: { mode: 'inset', depth: 2 },
      focused: { mode: 'raised', depth: 2, focusRing: true },
      disabled: { action: 'skip', opacity: 0.4 },
      loading: { mode: 'raised', depth: 2 },
      selected: { mode: 'inset', depth: 2 },
      checked: { mode: 'inset', depth: 2 },
      unchecked: { mode: 'raised', depth: 2 },
      indeterminate: { mode: 'raised', depth: 1 },
      invalid: { mode: 'raised', depth: 2 },
      readonly: { action: 'skip', opacity: 0.7 },
      open: { mode: 'inset', depth: 1 },
      closed: { mode: 'raised', depth: 2 },
      current: { mode: 'inset', depth: 2 },
      completed: { mode: 'raised', depth: 1 },
      upcoming: { mode: 'raised', depth: 2, opacity: 0.5 },
    },
    sizeOverrides: {
      sm: { intensity: 'i6', depth: 1 },
      md: { intensity: 'i10', depth: 2 },
      lg: { intensity: 'i12', depth: 3 },
    },
    componentOverrides: {
      switch: {
        rootFillPolicy: 'none',
        dualCarrier: {
          trackNode: 'Track', thumbNode: 'Thumb',
          trackMode: 'inset', thumbMode: 'raised',
          intensity: 'i10', trackDepth: 2, thumbDepth: 2,
          trackMaterial: 'inset', thumbMaterial: 'raised',
        },
      },
      range: {
        rootFillPolicy: 'none',
        dualCarrier: {
          trackNode: 'Track', thumbNode: 'Thumb',
          trackMode: 'inset', thumbMode: 'raised',
          intensity: 'i10', trackDepth: 1, thumbDepth: 2,
          trackMaterial: 'inset', thumbMaterial: 'raised',
          fillNode: 'Fill', fillMaterial: 'surface',
        },
      },
      checkbox: {
        semanticCarrier: 'box', rootRole: 'layout-container',
        carrierModeByChecked: { unchecked: 'inset', checked: 'raised', none: 'surface' },
      },
      radio: {
        semanticCarrier: 'circle', rootRole: 'layout-container',
        carrierModeByChecked: { unchecked: 'inset', checked: 'raised' },
      },
      password_input: { rootFillPolicy: 'none', rootRole: 'layout-container' },
      pagination: { rootFillPolicy: 'none', rootRole: 'layout-container' },
      tabs: {
        rootFillPolicy: 'none',
        rootRole: 'layout-container',
        tabItemLogic: true,
      },
      stepper: { rootFillPolicy: 'none', rootRole: 'layout-container', stepperIndicatorLogic: true },
      select: { rootFillPolicy: 'none', rootRole: 'layout-container' },
    },
    carrierOverrides: {
      checkbox: 'box',
      radio: 'circle',
      select: 'control',
      pagination: 'pageItem',
    },
  },
  {
    surfaceRole: 'contained',
    appliesTo: ['inline_message', 'empty_state'],
    effectStack: '6-layer',
    intensity: 'i10',
    baseState: { mode: 'inset', depth: 2 },
    stateOverrides: {},
    componentOverrides: {
      inline_message: { surfaceFillNodes: ['ContentSlot'] },
    },
  },
  {
    surfaceRole: 'contained-raised',
    appliesTo: ['alert', 'card'],
    effectStack: '6-layer',
    intensity: 'i10',
    baseState: { mode: 'raised', depth: 2 },
    stateOverrides: {},
  },
  {
    surfaceRole: 'persistent',
    appliesTo: ['appbar', 'sidebar', 'navbar'],
    effectStack: '6-layer',
    intensity: 'i14',
    baseState: { mode: 'raised', depth: 3 },
    stateOverrides: {},
    componentOverrides: {
      navbar: { rootFillPolicy: 'variant-driven' },
    },
  },
  {
    surfaceRole: 'overlay',
    appliesTo: ['popover', 'tooltip', 'dialog', 'menu', 'flag'],
    effectStack: '6-layer',
    intensity: 'i14',
    baseState: { mode: 'raised', depth: 4 },
    stateOverrides: {},
    componentOverrides: {
      menu: { rootFillPolicy: 'none', surfaceFillNodes: ['Surface'] },
      tooltip: { rootFillPolicy: 'surface' },
      popover: { rootFillPolicy: 'none', surfaceFillNodes: ['Surface'] },
    },
  },
]

// ── Utilities ────────────────────────────────────────────────────

function buildRecipeMap(recipes: readonly NeumorphismRecipe[]): Map<string, NeumorphismRecipe> {
  const map = new Map<string, NeumorphismRecipe>()
  for (const recipe of recipes) {
    for (const key of recipe.appliesTo) {
      map.set(key, recipe)
    }
  }
  return map
}

function componentKeyToSnake(name: string): string {
  return name.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase()
}

function hexToFigmaRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '')
  return {
    r: parseInt(clean.substring(0, 2), 16) / 255,
    g: parseInt(clean.substring(2, 4), 16) / 255,
    b: parseInt(clean.substring(4, 6), 16) / 255,
  }
}

function snakeToDash(key: string): string {
  return key.replace(/_/g, '-')
}

function filterVarMap(
  fullVarMap: Record<string, string>,
  recipe: NeumorphismRecipe,
  componentKey: string,
): Record<string, string> {
  if (recipe.effectStack === 'none') return {}

  const filtered: Record<string, string> = {}
  const intensities = new Set<string>()

  if (recipe.intensity) intensities.add(recipe.intensity)
  if (recipe.sizeOverrides) {
    for (const sizeOvr of Object.values(recipe.sizeOverrides)) {
      if (sizeOvr.intensity) intensities.add(sizeOvr.intensity)
    }
  }

  const configs: Array<{ mode: string; depth: number }> = []
  if (recipe.baseState.mode && recipe.baseState.depth) {
    configs.push({ mode: recipe.baseState.mode, depth: recipe.baseState.depth })
  }
  for (const override of Object.values(recipe.stateOverrides)) {
    if (override.mode && override.depth) {
      configs.push({ mode: override.mode, depth: override.depth })
    }
  }
  if (recipe.sizeOverrides) {
    for (const sizeOvr of Object.values(recipe.sizeOverrides)) {
      if (sizeOvr.depth) {
        for (const mode of ['raised', 'inset']) {
          configs.push({ mode, depth: sizeOvr.depth })
        }
      }
    }
  }

  for (const intensity of intensities) {
    for (const { mode, depth } of configs) {
      for (let layer = 0; layer < 6; layer++) {
        const base = `neumorphism/${intensity}/${mode}/depth-${depth}/layer-${layer}`
        for (const prop of ['color', 'offset-x', 'offset-y', 'blur']) {
          const key = `${base}/${prop}`
          if (fullVarMap[key]) filtered[key] = fullVarMap[key]
        }
      }
    }
  }

  if (fullVarMap['surface']) filtered['surface'] = fullVarMap['surface']
  if (fullVarMap['color/surface']) filtered['color/surface'] = fullVarMap['color/surface']
  if (fullVarMap['color/utility/surface']) filtered['color/utility/surface'] = fullVarMap['color/utility/surface']

  for (const intensity of intensities) {
    for (const mat of ['surface', 'highlight', 'shade', 'raised', 'inset']) {
      const matKey = `neumorphism/${intensity}/material/${mat}`
      if (fullVarMap[matKey]) filtered[matKey] = fullVarMap[matKey]
    }
  }

  const dashKey = snakeToDash(componentKey)
  const prefix = `${dashKey}/`
  for (const [varName, varId] of Object.entries(fullVarMap)) {
    if (varName.startsWith(prefix)) {
      filtered[varName] = varId
    }
  }

  const contrastScales = ['neutral', 'primary', 'secondary', 'accent', 'error', 'warning', 'success', 'info']
  const contrastShades = ['100', '200', '300', '700', '800', '900']
  for (const scale of contrastScales) {
    for (const shade of contrastShades) {
      const key = `${scale}-${shade}`
      if (fullVarMap[key]) filtered[key] = fullVarMap[key]
      const colorKey = `color/${scale}/${shade}`
      if (fullVarMap[colorKey]) filtered[colorKey] = fullVarMap[colorKey]
    }
  }
  if (fullVarMap['color-dark']) filtered['color-dark'] = fullVarMap['color-dark']
  if (fullVarMap['color-light']) filtered['color-light'] = fullVarMap['color-light']
  if (fullVarMap['color/utility/dark']) filtered['color/utility/dark'] = fullVarMap['color/utility/dark']
  if (fullVarMap['color/utility/light']) filtered['color/utility/light'] = fullVarMap['color/utility/light']

  return filtered
}

// ── Script Generators ────────────────────────────────────────────

function generatePreflightScript(): string {
  return `
    const sets = [];
    for (const page of figma.root.children) {
      const found = page.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] });
      for (const node of found) {
        if (node.type === 'COMPONENT' && node.parent && node.parent.type === 'COMPONENT_SET') continue;
        sets.push({ id: node.id, name: node.name, nodeType: node.type });
      }
    }

    const variables = figma.variables.getLocalVariables();
    const varMap = {};
    for (const v of variables) {
      varMap[v.name] = v.id;
    }

    return json.safe({ sets, varMap });
  `
}

function generateTreatmentScript(
  componentSetId: string,
  componentKey: string,
  recipe: NeumorphismRecipe,
  varMap: Record<string, string>,
  surfaceRgb: { r: number; g: number; b: number },
): string {
  const compOverride = recipe.componentOverrides?.[componentKey]
  const carrierNodeName = recipe.carrierOverrides?.[componentKey] ?? null
  const skipRootFill = compOverride?.rootFillPolicy === 'transparent' || compOverride?.rootFillPolicy === 'none'
  const isComposite = compOverride?.rootRole === 'layout-container'
  const sizeOverrides = recipe.sizeOverrides ?? null
  const dashComponentKey = snakeToDash(componentKey)
  const dualCarrier = compOverride?.dualCarrier ?? null

  const surfaceFillNodes = compOverride?.surfaceFillNodes ?? []

  const recipeData = {
    intensity: recipe.intensity,
    baseMode: recipe.baseState.mode,
    baseDepth: recipe.baseState.depth,
    stateOverrides: recipe.stateOverrides,
    carrierNodeName,
    skipRootFill,
    isComposite,
    sizeOverrides,
    componentKey: dashComponentKey,
    dualCarrier,
    surfaceFillNodes,
    componentOverrides: recipe.componentOverrides ?? {},
  }

  return `
    const setNode = figma.getNodeById(${JSON.stringify(componentSetId)});
    if (!setNode || (setNode.type !== 'COMPONENT_SET' && setNode.type !== 'COMPONENT')) {
      return json.safe({ error: 'Component set/component not found', applied: 0, failed: 0 });
    }

    const recipe = ${JSON.stringify(recipeData)};
    const varMap = ${JSON.stringify(varMap)};
    const surfaceRgb = ${JSON.stringify(surfaceRgb)};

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
      if (val && typeof val === 'object' && 'r' in val) return val;
      if (val && typeof val === 'object' && 'id' in val) {
        var aliased = figma.variables.getVariableById(val.id);
        if (aliased) {
          var aModes = Object.keys(aliased.valuesByMode);
          if (aModes.length) {
            var aVal = aliased.valuesByMode[aModes[0]];
            if (aVal && typeof aVal === 'object' && 'r' in aVal) return aVal;
          }
        }
      }
      return { r: 0, g: 0, b: 0, a: 0.1 };
    }

    function resolveState(variantName) {
      var parts = variantName.split(',').map(function(s) { return s.trim(); });
      for (var idx = 0; idx < parts.length; idx++) {
        var lower = parts[idx].toLowerCase();
        if (lower.startsWith('state=')) {
          return parts[idx].split('=')[1].trim().toLowerCase();
        }
      }
      return 'default';
    }

    function resolveSize(variantName) {
      var parts = variantName.split(',').map(function(s) { return s.trim(); });
      for (var idx = 0; idx < parts.length; idx++) {
        var lower = parts[idx].toLowerCase();
        if (lower.startsWith('size=')) {
          return parts[idx].split('=')[1].trim().toLowerCase();
        }
      }
      return 'md';
    }

    function resolveAppearance(variantName) {
      var parts = variantName.split(',').map(function(s) { return s.trim(); });
      var axisNames = ['appearance=', 'tone=', 'emphasis=', 'kind='];
      for (var idx = 0; idx < parts.length; idx++) {
        var lower = parts[idx].toLowerCase();
        for (var ai = 0; ai < axisNames.length; ai++) {
          if (lower.startsWith(axisNames[ai])) {
            return parts[idx].split('=')[1].trim().toLowerCase();
          }
        }
      }
      return 'default';
    }

    function findCarrierNode(parent, carrierName) {
      if (!carrierName) return null;
      var lowerName = carrierName.toLowerCase();
      for (var ci = 0; ci < parent.children.length; ci++) {
        var child = parent.children[ci];
        if (child.name.toLowerCase() === lowerName) return child;
      }
      for (var ci2 = 0; ci2 < parent.children.length; ci2++) {
        var child2 = parent.children[ci2];
        if ('children' in child2) {
          var found = findCarrierNode(child2, carrierName);
          if (found) return found;
        }
      }
      return null;
    }

    var layerCache = {};

    function resolveLayers(intensity, mode, depth) {
      var cacheKey = intensity + '/' + mode + '/' + depth;
      if (layerCache[cacheKey]) return layerCache[cacheKey];

      var layers = [];
      for (var i = 0; i < 6; i++) {
        var tokenBase = 'neumorphism/' + intensity + '/' + mode + '/depth-' + depth + '/layer-' + i;
        layers.push({
          colorId: varMap[tokenBase + '/color'] || null,
          color: getVarColor(varMap[tokenBase + '/color']),
          ox: getVarFloat(varMap[tokenBase + '/offset-x']),
          oxId: varMap[tokenBase + '/offset-x'] || null,
          oy: getVarFloat(varMap[tokenBase + '/offset-y']),
          oyId: varMap[tokenBase + '/offset-y'] || null,
          blur: getVarFloat(varMap[tokenBase + '/blur']),
          blurId: varMap[tokenBase + '/blur'] || null,
        });
      }
      layerCache[cacheKey] = layers;
      return layers;
    }

    function resolveVariable(varId) {
      if (!varId) return null;
      return figma.variables.getVariableById(varId);
    }

    function buildEffectStack(intensity, mode, depth) {
      var isRaised = mode === 'raised';
      var outerType = isRaised ? 'DROP_SHADOW' : 'INNER_SHADOW';
      var innerType = isRaised ? 'INNER_SHADOW' : 'DROP_SHADOW';
      var layers = resolveLayers(intensity, mode, depth);

      var effects = [];
      for (var i = 0; i < 6; i++) {
        var effectType = i < 4 ? outerType : innerType;

        var effect = {
          type: effectType,
          visible: true,
          color: layers[i].color,
          offset: { x: layers[i].ox, y: layers[i].oy },
          radius: layers[i].blur,
          spread: 0,
          blendMode: 'NORMAL',
        };

        var colorVar = resolveVariable(layers[i].colorId);
        if (colorVar) effect = figma.variables.setBoundVariableForEffect(effect, 'color', colorVar);

        var blurVar = resolveVariable(layers[i].blurId);
        if (blurVar) effect = figma.variables.setBoundVariableForEffect(effect, 'radius', blurVar);

        var oxVar = resolveVariable(layers[i].oxId);
        if (oxVar) effect = figma.variables.setBoundVariableForEffect(effect, 'offsetX', oxVar);

        var oyVar = resolveVariable(layers[i].oyId);
        if (oyVar) effect = figma.variables.setBoundVariableForEffect(effect, 'offsetY', oyVar);

        effects.push(effect);
      }
      return effects;
    }

    function bindSurfaceFill(targetNode) {
      var surfaceVarId = varMap['surface'] || varMap['color/surface'] || varMap['color/utility/surface'];
      var paint = { type: 'SOLID', color: surfaceRgb, visible: true };
      var surfaceVar = resolveVariable(surfaceVarId);
      if (surfaceVar) paint = figma.variables.setBoundVariableForPaint(paint, 'color', surfaceVar);
      targetNode.fills = [paint];
    }

    function bindMaterialFill(targetNode, materialName, intensity) {
      var tokenPath = 'neumorphism/' + (intensity || recipe.intensity || 'i10') + '/material/' + materialName;
      var matVarId = varMap[tokenPath];
      if (matVarId) {
        var matVar = resolveVariable(matVarId);
        if (matVar) {
          var paint = { type: 'SOLID', color: surfaceRgb, visible: true };
          paint = figma.variables.setBoundVariableForPaint(paint, 'color', matVar);
          targetNode.fills = [paint];
          return;
        }
      }
      bindSurfaceFill(targetNode);
    }

    function bindColorVar(targetNode, varId, channel) {
      var colorVar = resolveVariable(varId);
      if (!colorVar) return false;
      var paint = { type: 'SOLID', color: { r: 0, g: 0, b: 0 }, visible: true };
      paint = figma.variables.setBoundVariableForPaint(paint, 'color', colorVar);
      if (channel === 'fill') {
        targetNode.fills = [paint];
      } else if (channel === 'stroke') {
        targetNode.strokes = [paint];
      }
      return true;
    }

    function luminance(c) {
      function ch(v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
      return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
    }

    function contrastRatio(c1, c2) {
      var l1 = luminance(c1), l2 = luminance(c2);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    function isFillProblematic(fillVarId) {
      var color = getVarColor(fillVarId);
      if (!color) return true;
      if (color.a !== undefined && color.a < 0.1) return true;
      return contrastRatio(color, surfaceRgb) < 3.0;
    }

    function getForegroundTokenId() {
      var surfaceLum = luminance(surfaceRgb);
      if (surfaceLum > 0.4) {
        return varMap['color-dark'] || varMap['color/utility/dark'];
      }
      return varMap['color-light'] || varMap['color/utility/light'];
    }

    function resolveEmphasis(variantName) {
      var parts = variantName.split(',').map(function(s) { return s.trim(); });
      var axisNames = ['emphasis=', 'variant='];
      for (var idx = 0; idx < parts.length; idx++) {
        var lower = parts[idx].toLowerCase();
        for (var ai = 0; ai < axisNames.length; ai++) {
          if (lower.startsWith(axisNames[ai])) {
            return parts[idx].split('=')[1].trim().toLowerCase();
          }
        }
      }
      return null;
    }

    function rebindContentChannels(parent, appearance, state, variantName) {
      var compKey = recipe.componentKey;
      var emphasis = variantName ? resolveEmphasis(variantName) : null;
      var fillTokenId;

      if (state !== 'default' && state !== '') {
        fillTokenId = varMap[compKey + '/' + appearance + '/' + state + '/fill'];
        if (!fillTokenId && emphasis) {
          fillTokenId = varMap[compKey + '/' + appearance + '/' + emphasis + '/' + state + '/fill'];
        }
      }
      if (!fillTokenId) {
        fillTokenId = varMap[compKey + '/' + appearance + '/fill'];
      }
      if (!fillTokenId && emphasis) {
        fillTokenId = varMap[compKey + '/' + appearance + '/' + emphasis + '/fill'];
      }
      if (!fillTokenId) {
        fillTokenId = varMap[compKey + '/' + appearance + '/subtle/fill'];
      }
      if (!fillTokenId) {
        fillTokenId = varMap[compKey + '/' + appearance + '/bold/fill'];
      }
      if (!fillTokenId) return 0;

      var activeTokenId = fillTokenId;
      var neutralAppearances = ['default', 'subtle', 'neutral', 'outline', 'secondary', 'inverse'];
      var isNeutralAppearance = false;
      for (var ni = 0; ni < neutralAppearances.length; ni++) {
        if (appearance === neutralAppearances[ni]) { isNeutralAppearance = true; break; }
      }
      if (isNeutralAppearance && isFillProblematic(fillTokenId)) {
        var fg = getForegroundTokenId();
        if (fg) activeTokenId = fg;
      }

      var bound = 0;
      var queue = [parent];
      while (queue.length > 0) {
        var node = queue.shift();
        if (!('children' in node)) continue;
        for (var ci = 0; ci < node.children.length; ci++) {
          var child = node.children[ci];

          if (child.type === 'TEXT') {
            if (bindColorVar(child, activeTokenId, 'fill')) bound++;
          }

          if (child.type === 'VECTOR' || child.type === 'BOOLEAN_OPERATION') {
            if (child.strokes && child.strokes.length > 0) {
              if (bindColorVar(child, activeTokenId, 'stroke')) bound++;
            } else if (child.fills && child.fills.length > 0) {
              if (bindColorVar(child, activeTokenId, 'fill')) bound++;
            }
          }

          if ('children' in child) {
            queue.push(child);
          }
        }
      }
      return bound;
    }

    var applied = 0;
    var failed = 0;
    var bindErrors = [];

    // Single COMPONENT: treat root as the only variant
    var _variants = setNode.type === 'COMPONENT_SET' ? setNode.children : [setNode];

    for (var vi = 0; vi < _variants.length; vi++) {
      var variant = _variants[vi];
      try {
        var state = resolveState(variant.name);
        var size = resolveSize(variant.name);
        var appearance = resolveAppearance(variant.name);

        // Skip appearance=none variants
        if (appearance === 'none') {
          variant.effects = [];
          applied++;
          continue;
        }

        var stateConfig = recipe.stateOverrides[state] || null;

        // Dual carrier: track + thumb each get their own mode (e.g. switch)
        if (recipe.dualCarrier) {
          var dc = recipe.dualCarrier;
          var dcIntensity = dc.intensity || recipe.intensity;
          var dcTrackDepth = dc.trackDepth || 1;
          var dcThumbDepth = dc.thumbDepth || 1;
          var trackNode = findCarrierNode(variant, dc.trackNode);
          var thumbNode = findCarrierNode(variant, dc.thumbNode);

          if (stateConfig && stateConfig.action === 'skip') {
            if (trackNode) { trackNode.effects = []; trackNode.fills = []; }
            if (thumbNode) { thumbNode.effects = []; thumbNode.fills = []; }
            variant.effects = [];
            if (stateConfig.opacity != null) variant.opacity = stateConfig.opacity;
          } else {
            if (trackNode) {
              trackNode.effects = buildEffectStack(dcIntensity, dc.trackMode, dcTrackDepth);
              if (dc.trackMaterial) {
                bindMaterialFill(trackNode, dc.trackMaterial, dcIntensity);
              } else {
                bindSurfaceFill(trackNode);
              }
              if ('clipsContent' in trackNode) trackNode.clipsContent = false;
            }
            if (thumbNode) {
              if (dcThumbDepth > 0) {
                thumbNode.effects = buildEffectStack(dcIntensity, dc.thumbMode, dcThumbDepth);
                if (dc.thumbMaterial) {
                  bindMaterialFill(thumbNode, dc.thumbMaterial, dcIntensity);
                } else {
                  bindSurfaceFill(thumbNode);
                }
              } else {
                thumbNode.effects = [];
              }
              if ('clipsContent' in thumbNode) thumbNode.clipsContent = false;
            }
            if (dc.fillNode) {
              var fillNode = findCarrierNode(variant, dc.fillNode);
              if (fillNode) {
                if (dc.fillMaterial) {
                  bindMaterialFill(fillNode, dc.fillMaterial, dcIntensity);
                } else {
                  bindSurfaceFill(fillNode);
                }
              }
            }
            variant.effects = [];
          }
          if ('clipsContent' in variant) variant.clipsContent = false;
          applied++;
          continue;
        }

        if (stateConfig && stateConfig.action === 'skip') {
          variant.effects = [];
          if (stateConfig.opacity != null) variant.opacity = stateConfig.opacity;
          applied++;
          continue;
        }

        var mode = (stateConfig && stateConfig.mode) ? stateConfig.mode : recipe.baseMode;
        var depth = (stateConfig && stateConfig.depth) ? stateConfig.depth : recipe.baseDepth;
        var intensity = recipe.intensity;

        // Apply size overrides
        if (recipe.sizeOverrides && recipe.sizeOverrides[size]) {
          var sizeOvr = recipe.sizeOverrides[size];
          if (sizeOvr.intensity) intensity = sizeOvr.intensity;
          if (sizeOvr.depth && !stateConfig) depth = sizeOvr.depth;
        }

        // Apply opacity from state if present
        if (stateConfig && stateConfig.opacity != null) {
          variant.opacity = stateConfig.opacity;
        }

        // Composites: skip root fill + effects, but apply to carrier if present
        if (recipe.isComposite) {
          if ('clipsContent' in variant) variant.clipsContent = false;
          variant.effects = [];

          // Stepper: per-indicator mode based on progress
          var compOvrCheck = recipe.componentOverrides ? recipe.componentOverrides[recipe.componentKey] : null;
          if (!compOvrCheck) {
            for (var ck2 in recipe.componentOverrides) {
              if (recipe.componentKey.replace(/-/g, '_') === ck2 || recipe.componentKey === ck2.replace(/_/g, '-')) {
                compOvrCheck = recipe.componentOverrides[ck2];
                break;
              }
            }
          }
          if (compOvrCheck && compOvrCheck.stepperIndicatorLogic) {
            var progressMap = { 'start': 1, 'middle': 3, 'end': 5 };
            var progressParts = variant.name.split(',').map(function(s) { return s.trim(); });
            var currentStep = 1;
            for (var pp = 0; pp < progressParts.length; pp++) {
              var ppLower = progressParts[pp].toLowerCase();
              if (ppLower.startsWith('progress=')) {
                var progVal = progressParts[pp].split('=')[1].trim().toLowerCase();
                currentStep = progressMap[progVal] || 1;
                break;
              }
            }

            for (var stepIdx = 0; stepIdx < variant.children.length; stepIdx++) {
              var stepFrame = variant.children[stepIdx];
              var stepNum = stepIdx + 1;
              var indRow = null;
              for (var src = 0; src < stepFrame.children.length; src++) {
                if (stepFrame.children[src].name === 'IndicatorRow') {
                  indRow = stepFrame.children[src];
                  break;
                }
              }
              if (!indRow) continue;

              for (var irc = 0; irc < indRow.children.length; irc++) {
                var indChild = indRow.children[irc];
                if (indChild.name === 'Indicator') {
                  if (stepNum === currentStep) {
                    indChild.effects = buildEffectStack(intensity, 'inset', 1);
                    bindSurfaceFill(indChild);
                  } else if (stepNum < currentStep) {
                    indChild.effects = buildEffectStack(intensity, 'raised', 1);
                    bindSurfaceFill(indChild);
                  } else {
                    indChild.effects = buildEffectStack(intensity, 'inset', 1);
                    bindSurfaceFill(indChild);
                  }
                } else if (indChild.name === 'ConnectorLeft' || indChild.name === 'ConnectorRight') {
                  indChild.effects = buildEffectStack(intensity, 'inset', 1);
                  bindSurfaceFill(indChild);
                }
              }
            }

            applied++;
            continue;
          }
          if (compOvrCheck && compOvrCheck.tabItemLogic) {
            var tabParts = variant.name.split(',').map(function(s) { return s.trim(); });
            var activeTabName = '';
            for (var tp = 0; tp < tabParts.length; tp++) {
              var tpLower = tabParts[tp].toLowerCase();
              if (tpLower.startsWith('tab=')) {
                activeTabName = tabParts[tp].split('=')[1].trim();
                break;
              }
            }

            var contentNode = findCarrierNode(variant, 'ContentContainer');
            if (contentNode) {
              contentNode.effects = buildEffectStack(intensity, 'raised', depth);
              bindSurfaceFill(contentNode);
              if ('clipsContent' in contentNode) contentNode.clipsContent = false;
            }

            var tabListNode = findCarrierNode(variant, 'TabList');
            if (tabListNode && 'children' in tabListNode) {
              for (var ti = 0; ti < tabListNode.children.length; ti++) {
                var tabItem = tabListNode.children[ti];
                if (tabItem.name === activeTabName) {
                  tabItem.effects = buildEffectStack(intensity, 'raised', depth);
                  bindSurfaceFill(tabItem);
                } else {
                  tabItem.effects = [];
                  bindSurfaceFill(tabItem);
                  var fgToken = getForegroundTokenId();
                  if (fgToken && 'children' in tabItem) {
                    for (var tci = 0; tci < tabItem.children.length; tci++) {
                      var tabChild = tabItem.children[tci];
                      if (tabChild.type === 'TEXT') {
                        bindColorVar(tabChild, fgToken, 'fill');
                      }
                    }
                  }
                }
                if ('clipsContent' in tabItem) tabItem.clipsContent = false;
              }
            }

            applied++;
            continue;
          }
          if (recipe.carrierNodeName) {
            var carrier = findCarrierNode(variant, recipe.carrierNodeName);
            if (carrier) {
              var carrierMode = mode;
              var compOvr = recipe.componentOverrides ? recipe.componentOverrides[recipe.componentKey] : null;
              if (!compOvr) {
                for (var ck in recipe.componentOverrides) {
                  if (recipe.componentKey.replace(/-/g, '_') === ck || recipe.componentKey === ck.replace(/_/g, '-')) {
                    compOvr = recipe.componentOverrides[ck];
                    break;
                  }
                }
              }
              if (compOvr && compOvr.carrierModeByChecked) {
                var checkedParts = variant.name.split(',').map(function(s) { return s.trim(); });
                for (var cpi = 0; cpi < checkedParts.length; cpi++) {
                  var cpLower = checkedParts[cpi].toLowerCase();
                  if (cpLower.startsWith('checked=')) {
                    var checkedVal = checkedParts[cpi].split('=')[1].trim().toLowerCase();
                    if (compOvr.carrierModeByChecked[checkedVal]) {
                      carrierMode = compOvr.carrierModeByChecked[checkedVal];
                    }
                    break;
                  }
                }
              }
              if (carrierMode === 'surface') {
                carrier.effects = [];
                bindSurfaceFill(carrier);
              } else {
                carrier.effects = buildEffectStack(intensity, carrierMode, depth);
                bindSurfaceFill(carrier);
              }
              if ('clipsContent' in carrier) carrier.clipsContent = false;
            }
          }
          applied++;
          continue;
        }

        // Determine effect target: carrier node or root
        var effectTarget = variant;
        if (recipe.carrierNodeName) {
          var carrier = findCarrierNode(variant, recipe.carrierNodeName);
          if (carrier) effectTarget = carrier;
        }

        // Apply 6-layer effect stack
        effectTarget.effects = buildEffectStack(intensity, mode, depth);

        // Bind surface fill
        if (!recipe.skipRootFill) {
          bindSurfaceFill(variant);
        }

        // Rebind content channels: old fill color → label/icon color per state
        rebindContentChannels(variant, appearance, state, variant.name);

        // Surface fill specific child nodes (MoreIndicator, ContentSlot, etc.)
        if (recipe.surfaceFillNodes) {
          for (var sfn = 0; sfn < recipe.surfaceFillNodes.length; sfn++) {
            var sfNode = findCarrierNode(variant, recipe.surfaceFillNodes[sfn]);
            if (sfNode) bindSurfaceFill(sfNode);
          }
        }

        // Disable clip content on root
        if ('clipsContent' in variant) variant.clipsContent = false;

        applied++;
      } catch (e) {
        failed++;
        if (bindErrors.length < 5) bindErrors.push(variant.name + ': ' + (e.message || String(e)));
      }
    }

    return json.safe({ applied, failed, total: _variants.length, bindErrors });
  `
}

// ── Main Entry ───────────────────────────────────────────────────

export async function applyNeumorphismToComponents(
  callUseFigma: CallUseFigma,
  surfaceColor: string,
  onProgress?: (message: string) => void,
  allowedKeys?: ReadonlySet<string>,
): Promise<TreatmentResult> {
  const report = (msg: string) => onProgress?.(msg)
  const recipeMap = buildRecipeMap(RECIPES)
  const surfaceRgb = hexToFigmaRgb(surfaceColor)

  report('Discovering component sets and variable registry...')
  const preflight = await callUseFigma(
    generatePreflightScript(),
    'Preflight: discover components + variables',
  ) as { sets: Array<{ id: string; name: string }>; varMap: Record<string, string> }

  if (!preflight.sets.length) {
    return { applied: 0, skipped: 0, failures: ['No component sets found.'], details: [] }
  }

  const fullVarMap = preflight.varMap
  report(`Found ${preflight.sets.length} component sets, ${Object.keys(fullVarMap).length} variables.`)

  let applied = 0
  let skipped = 0
  const failures: string[] = []
  const details: string[] = []

  const scopeActive = allowedKeys !== undefined && allowedKeys.size > 0

  for (const set of preflight.sets) {
    const key = componentKeyToSnake(set.name)
    if (scopeActive && !allowedKeys.has(key)) {
      details.push(`${key}: skipped (outside selected scope)`)
      skipped++
      continue
    }
    const recipe = recipeMap.get(key)

    if (!recipe) {
      details.push(`${key}: skipped (no recipe mapping)`)
      skipped++
      continue
    }

    if (recipe.effectStack === 'none') {
      details.push(`${key}: skipped (surfaceRole=none)`)
      skipped++
      continue
    }

    report(`Applying neumorphism to ${set.name}...`)
    const filteredVarMap = filterVarMap(fullVarMap, recipe, key)

    try {
      const result = await callUseFigma(
        generateTreatmentScript(set.id, key, recipe, filteredVarMap, surfaceRgb),
        `Apply neumorphism to ${set.name}`,
      ) as { applied: number; failed: number; error?: string; bindErrors?: string[] }

      if (result.error) {
        failures.push(`${key}: ${result.error}`)
      } else if (result.failed > 0) {
        failures.push(`${key}: ${result.failed} variant(s) failed`)
        if (result.bindErrors?.length) {
          details.push(...result.bindErrors.map((e: string) => `  ${key}: ${e}`))
        }
        applied++
      } else {
        applied++
      }

      details.push(`${key}: ${result.applied}/${result.applied + result.failed} variants treated`)
    } catch (err) {
      failures.push(`${key}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  report(`Done: ${applied} applied, ${skipped} skipped, ${failures.length} issues.`)
  return { applied, skipped, failures, details }
}
