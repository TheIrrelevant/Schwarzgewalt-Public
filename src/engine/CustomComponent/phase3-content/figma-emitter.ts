/**
 * @file figma-emitter — assembles the use_figma payload from walker spec + alias list
 * @module engine/custom-component/phase3-content/figma-emitter
 * @category engine
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 5.c -- (Step 6) elevation per-sub-property override. Bindings now carry
 *              `{ presetKey: string | null, propertyOverrides: {layer-N:prop -> varId} }`;
 *              post-pass merges -- override wins per slot, preset fills the rest. Layer count
 *              expands when an override targets a deeper layer than the preset/source effects.
 * @depends walker-types.ts
 * @depends alias-builder.ts
 * @depends style-to-figma.ts
 * @depends match-aliases.ts
 * @depends inject-aliases.ts
 * @depends figma-interpreter.ts
 */

import type { WalkerCaptureResult, WalkerNode } from './walker-types'
import type { AliasEntry } from './alias-builder'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'
import type { DiscoveredElevationPreset } from './discover-elevation-tokens'
import {
  descriptorsFor,
  aliasName,
  type ExtractedValue,
  type PropertyDescriptor,
} from './style-to-figma'
import { findAliasForNode } from './match-aliases'
import { buildInjectAliasesScript } from './inject-aliases'
// `multi-mode-alias.ts` + `inject-multimode-aliases.ts` are NOT used here. They were tied to
// per-state `addMode`, which Figma's free plan caps at 1. Single-mode alias injection (this
// emitter's path) is plan-agnostic: every variant binds to the same single-value variable, and
// state-distinguishing properties (rotation, x/y, etc.) stay as literals because they're not
// in the alias descriptor set.
import { FIGMA_INTERPRETER_SOURCE } from './figma-interpreter'

export interface EmitterInput {
  readonly componentName: string
  readonly walkerRoot: WalkerNode
  readonly aliases: readonly AliasEntry[]
  readonly systemTokens: readonly SystemTokenManifestEntry[]
  /**
   * Local Figma style id (e.g. `S:<hex>,`) chosen by the user. When non-null the post-pass
   * tries `setTextStyleIdAsync(id)` directly first -- correct path for styles that live in
   * the current file. Null = leave walker-derived font in place.
   */
  readonly applyToAllTextStyleId?: string | null
  /**
   * Published library key for the same style, when available. Used as a fallback when the
   * local id is rejected (i.e. the style lives in a published library of another file).
   * The post-pass calls `importStyleByKeyAsync(key)` and binds the imported style's id.
   */
  readonly applyToAllTextStyleKey?: string | null
  /**
   * Per-snap elevation preset bindings. The post-pass walks the created tree, computes each
   * node's effect signature, and rebinds matching nodes' effect sub-properties to the chosen
   * preset's variables (offset-x, offset-y, blur, color per layer).
   */
  readonly elevationBindings?: readonly { signatureKey: string; presetKey: string | null; propertyOverrides: Readonly<Record<string, string>> }[]
  /**
   * Treatment-aware preset tree from `discover-elevation-tokens`. Forwarded so the post-pass
   * can resolve a presetKey to its variable list and bind each sub-property by name.
   */
  readonly elevationPresets?: readonly DiscoveredElevationPreset[]
}

export interface EmitterResult {
  readonly payload: string
  readonly aliasCount: number
  readonly nodeCount: number
}

interface BoundSpec {
  readonly type: WalkerNode['type']
  readonly name: string
  readonly width: number
  readonly height: number
  readonly x: number
  readonly y: number
  readonly rotation: number
  readonly opacity: number
  readonly fills: WalkerNode['fills']
  readonly strokes: WalkerNode['strokes']
  readonly strokeWeight: number | null
  readonly cornerRadius: number | null
  readonly effects: WalkerNode['effects']
  readonly text: WalkerNode['text']
  readonly layout: WalkerNode['layout']
  readonly svgSource: string | null
  readonly boundVariables: Readonly<Record<string, string>>
  readonly children: readonly BoundSpec[]
}

function colorToHex(c: { r: number; g: number; b: number }): string {
  const ch = (v: number): string => {
    const n = Math.round(Math.max(0, Math.min(1, v)) * 255)
    return n.toString(16).padStart(2, '0').toUpperCase()
  }
  return `#${ch(c.r)}${ch(c.g)}${ch(c.b)}`
}

function makeSyntheticAlias(
  componentName: string,
  role: string,
  descriptor: PropertyDescriptor,
  value: ExtractedValue,
): AliasEntry | null {
  if (value.kind === 'absent' || value.kind === 'string') return null

  const leafName = `${role}-${descriptor.aliasKey}`
  const figmaPath = aliasName(componentName, descriptor.category, role, descriptor.aliasKey)

  if (value.kind === 'color') {
    return {
      name: leafName,
      category: descriptor.category,
      figmaPath,
      resolvedType: 'COLOR',
      primitiveTokenName: null,
      literalValue: colorToHex(value.value),
      bindings: [],
    }
  }
  return {
    name: leafName,
    category: descriptor.category,
    figmaPath,
    resolvedType: 'FLOAT',
    primitiveTokenName: null,
    literalValue: value.value,
    bindings: [],
  }
}

interface DecorateResult {
  readonly spec: BoundSpec
  readonly referencedAliases: readonly AliasEntry[]
  readonly syntheticAliases: readonly AliasEntry[]
  readonly nodeCount: number
}

function decorateNode(input: {
  componentName: string
  node: WalkerNode
  cssAliases: readonly AliasEntry[]
  collected: {
    referenced: Map<string, AliasEntry>
    synthetic: Map<string, AliasEntry>
  }
}): { spec: BoundSpec; nodeCount: number } {
  const { componentName, node, cssAliases, collected } = input
  const bound: Record<string, string> = {}
  const role = node.origin.role

  for (const descriptor of descriptorsFor(node.type)) {
    const value = descriptor.extract(node)
    if (value.kind === 'absent') continue

    const cssMatch = findAliasForNode({
      classNames: node.origin.classNames,
      descriptor,
      aliases: cssAliases,
    })
    if (cssMatch !== null) {
      bound[descriptor.figmaField] = cssMatch.figmaPath
      collected.referenced.set(cssMatch.figmaPath, cssMatch)
      continue
    }

    const synthetic = makeSyntheticAlias(componentName, role, descriptor, value)
    if (synthetic !== null) {
      bound[descriptor.figmaField] = synthetic.figmaPath
      collected.synthetic.set(synthetic.figmaPath, synthetic)
    }
  }

  const decoratedChildren: BoundSpec[] = []
  let childCount = 0
  for (const child of node.children) {
    const decorated = decorateNode({ componentName, node: child, cssAliases, collected })
    decoratedChildren.push(decorated.spec)
    childCount += decorated.nodeCount
  }

  const spec: BoundSpec = {
    type: node.type,
    name: node.name,
    width: node.width,
    height: node.height,
    x: node.x,
    y: node.y,
    rotation: node.rotation,
    opacity: node.opacity,
    fills: node.fills,
    strokes: node.strokes,
    strokeWeight: node.strokeWeight,
    cornerRadius: node.cornerRadius,
    effects: node.effects,
    text: node.text,
    layout: node.layout,
    svgSource: node.svgSource,
    boundVariables: bound,
    children: decoratedChildren,
  }
  return { spec, nodeCount: 1 + childCount }
}

function decorate(input: {
  componentName: string
  walkerRoot: WalkerNode
  cssAliases: readonly AliasEntry[]
}): DecorateResult {
  const collected = {
    referenced: new Map<string, AliasEntry>(),
    synthetic: new Map<string, AliasEntry>(),
  }
  const { spec, nodeCount } = decorateNode({
    componentName: input.componentName,
    node: input.walkerRoot,
    cssAliases: input.cssAliases,
    collected,
  })
  return {
    spec,
    referencedAliases: Array.from(collected.referenced.values()),
    syntheticAliases: Array.from(collected.synthetic.values()),
    nodeCount,
  }
}

/**
 * Assemble the use_figma payload for a single walker state.
 *
 * Layout of the produced JavaScript string:
 *   1. Variable creation block — `buildInjectAliasesScript(aliasesUsed)` creates / reuses Figma
 *      variables under `CustomComponents/<componentName>/...`. References to system tokens
 *      resolve to VARIABLE_ALIAS; raw walker values stay as literals. Returns a JSON summary.
 *   2. Interpreter source — `FIGMA_INTERPRETER_SOURCE` defines `__schwarzgewaltInterpret` plus
 *      helpers that walk the bound spec, create nodes, apply geometry / visuals / layout, and
 *      bind variables (setBoundVariable for scalars, setBoundVariableForPaint for fills).
 *   3. Entry call — invokes the interpreter with the embedded spec literal and the page root.
 *
 * Constant `systemTokens` is forwarded through inject-aliases (which already accepts the alias
 * list) — the lookup happens inside the variable block at runtime via `getLocalVariables()`.
 * We keep the parameter on the interface so future passes can resolve token presence ahead of
 * payload assembly (e.g. to skip primitives missing locally).
 */
export function emitFigmaPayload(input: EmitterInput): EmitterResult {
  const { componentName, walkerRoot, aliases, systemTokens } = input
  void systemTokens // reserved for future pre-resolution passes; not used in MVP

  const decorated = decorate({
    componentName,
    walkerRoot,
    cssAliases: aliases,
  })

  const aliasesUsed: readonly AliasEntry[] = [
    ...decorated.referencedAliases,
    ...decorated.syntheticAliases,
  ]

  const variableBlock =
    aliasesUsed.length > 0 ? wrapInIife(buildInjectAliasesScript(aliasesUsed)) : ''
  const specLiteral = JSON.stringify(decorated.spec)
  const componentNameLiteral = JSON.stringify(componentName)
  const applyIdLiteral = JSON.stringify(input.applyToAllTextStyleId ?? null)
  const applyKeyLiteral = JSON.stringify(input.applyToAllTextStyleKey ?? null)
  const elevationBindingsLiteral = JSON.stringify(input.elevationBindings ?? [])
  const elevationPresetsLiteral = JSON.stringify(input.elevationPresets ?? [])
  const entry = `var __sg_result;
try {
  await Promise.all([
    figma.loadFontAsync({ family: 'Inter', style: 'Thin' }),
    figma.loadFontAsync({ family: 'Inter', style: 'ExtraLight' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Light' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Regular' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Medium' }),
    figma.loadFontAsync({ family: 'Inter', style: 'SemiBold' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Bold' }),
    figma.loadFontAsync({ family: 'Inter', style: 'ExtraBold' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Black' }),
  ].map(function (p) { return p.catch(function () { return null; }); }));
  var __sg_totalPages = figma.root.children.length;
  var __sg_newPage = figma.createPage();
  __sg_newPage.name = (__sg_totalPages + 1) + ' — ' + ${componentNameLiteral};
  await figma.setCurrentPageAsync(__sg_newPage);
  __sg_result = __schwarzgewaltInterpret(${specLiteral}, __sg_newPage);
  __sg_result.pageId = __sg_newPage.id;
  __sg_result.pageName = __sg_newPage.name;
  var __sg_rootNode = await figma.getNodeByIdAsync(__sg_result.rootId);
  var __sg_textBindResult = await __sgApplyTextStyleToAll(__sg_rootNode, ${applyIdLiteral}, ${applyKeyLiteral});
  __sg_result.textStyleApplied = __sg_textBindResult.applied;
  __sg_result.textStyleErrors = __sg_textBindResult.errors;
  __sg_result.textStyleResolvedVia = __sg_textBindResult.resolvedVia;
  var __sg_elevBindResult = await __sgApplyElevationToAll(__sg_rootNode, ${elevationBindingsLiteral}, ${elevationPresetsLiteral});
  __sg_result.elevationApplied = __sg_elevBindResult.applied;
  __sg_result.elevationErrors = __sg_elevBindResult.errors;
} catch (e) {
  __sg_result = { error: 'interpreter: ' + (e && e.message ? e.message : String(e)), stack: e && e.stack ? String(e.stack) : null };
}
return __sg_result;`

  const payload = [variableBlock, FIGMA_INTERPRETER_SOURCE, APPLY_TEXT_STYLE_TO_ALL_SOURCE, APPLY_ELEVATION_TO_ALL_SOURCE, entry]
    .filter((segment) => segment.length > 0)
    .join('\n')

  return {
    payload,
    aliasCount: aliasesUsed.length,
    nodeCount: decorated.nodeCount,
  }
}

function wrapInIife(script: string): string {
  return `(function(){\n${script}\n})();`
}

/**
 * Async helper injected into the use_figma payload. Resolves the user-picked text style key
 * once (importStyleByKeyAsync for published library styles, falling back to the key as a local
 * id when import fails), walks the produced subtree, and binds setTextStyleIdAsync on every
 * TEXT descendant. Returns a summary the entry script attaches to its result.
 *
 * applyKey === null means "no override picked" -- the helper returns immediately and the
 * walker-derived font stays in place. Errors per node are collected, not thrown, so a single
 * bad node never kills the rest of the build.
 */
/**
 * Async helper injected into the use_figma payload. Walks the produced tree, computes each
 * TEXT-or-shape node's effect signature, and for any signature matching a binding entry,
 * rebinds the effect sub-properties (offsetX/offsetY/radius/color per layer) to the chosen
 * preset's Figma variables. The preset's variables are pre-grouped here into a layer map so
 * the runtime walk only needs an O(1) lookup per layer/property.
 *
 * Signature key MUST match the one produced by `snap-elevation`:
 *   `${type}|${offsetX}|${offsetY}|${blur}|${spread}|${colorHex}` joined by `::` for multi-layer.
 * BoundSpec effects don't carry the colorHex string directly -- we derive it from `color.{r,g,b}`
 * by rounding each channel back to 0..255 and formatting `#rrggbb`, matching `normalize-color`'s
 * output that snap-elevation stores.
 *
 * Per-layer preset variables: paths shaped like `<presetKey>/layer-<N>/<property>` for multi-layer
 * (neumorphism) or `<presetKey>/<property>` for flat (`elevation/N/...`). Property values we
 * understand: `offset-x`, `offset-y`, `blur` (FLOAT) and `color` (COLOR). Unknown leaves skipped.
 */
const APPLY_ELEVATION_TO_ALL_SOURCE = `
function __sgBuildElevationIndex(presets) {
  // presetKey -> { layers: { N -> { offset-x: id, offset-y: id, blur: id, color: id } }, flat: {same map} }
  var out = {};
  for (var pi = 0; pi < presets.length; pi++) {
    var p = presets[pi];
    var idx = { layers: {}, flat: {} };
    for (var vi = 0; vi < p.variables.length; vi++) {
      var v = p.variables[vi];
      // Strip the presetKey prefix; remainder is either "layer-N/prop" or "prop"
      var tail = v.path;
      if (tail.indexOf(p.presetKey + '/') === 0) tail = tail.slice(p.presetKey.length + 1);
      var lm = tail.match(/^layer-(\\d+)\\/(.+)$/);
      if (lm) {
        var n = parseInt(lm[1], 10);
        if (!idx.layers[n]) idx.layers[n] = {};
        idx.layers[n][lm[2]] = v.id;
      } else {
        idx.flat[tail] = v.id;
      }
    }
    out[p.presetKey] = idx;
  }
  return out;
}

function __sgRgbToHex(c) {
  function ch(x) { var n = Math.round(Math.max(0, Math.min(1, x)) * 255); var s = n.toString(16); return s.length < 2 ? '0' + s : s; }
  return '#' + ch(c.r) + ch(c.g) + ch(c.b);
}

function __sgNodeEffectsSignature(node) {
  if (!node.effects || !node.effects.length) return null;
  var parts = [];
  for (var i = 0; i < node.effects.length; i++) {
    var e = node.effects[i];
    if (e.type !== 'DROP_SHADOW' && e.type !== 'INNER_SHADOW') continue;
    var type = e.type === 'INNER_SHADOW' ? 'inset' : 'drop';
    var ox = e.offset ? e.offset.x : 0;
    var oy = e.offset ? e.offset.y : 0;
    var blur = typeof e.radius === 'number' ? e.radius : 0;
    var spread = typeof e.spread === 'number' ? e.spread : 0;
    var hex = e.color ? __sgRgbToHex(e.color) : '#000000';
    parts.push(type + '|' + ox + '|' + oy + '|' + blur + '|' + spread + '|' + hex);
  }
  if (parts.length === 0) return null;
  return parts.join('::');
}

async function __sgApplyElevationToAll(rootNode, bindings, presets) {
  var out = { applied: 0, errors: [] };
  if (!rootNode || !bindings.length) return out;
  // signatureKey -> { presetKey, propertyOverrides }
  var sigToBinding = {};
  for (var bi = 0; bi < bindings.length; bi++) sigToBinding[bindings[bi].signatureKey] = bindings[bi];
  var index = __sgBuildElevationIndex(presets);
  var nodes = [];
  function __sg_collect(n) {
    if (!n) return;
    if (n.effects && n.effects.length) nodes.push(n);
    var kids = n.children;
    if (kids && kids.length) for (var i = 0; i < kids.length; i++) __sg_collect(kids[i]);
  }
  __sg_collect(rootNode);
  for (var ni = 0; ni < nodes.length; ni++) {
    var node = nodes[ni];
    var sig = __sgNodeEffectsSignature(node);
    if (sig === null) continue;
    var binding = sigToBinding[sig];
    if (!binding) continue;
    var presetIdx = binding.presetKey ? index[binding.presetKey] : null;
    var propOverrides = binding.propertyOverrides || {};
    // Resolve final variable id for a (layer, prop) slot: per-property override wins, else
    // preset's layer-N entry (or flat for layer-0 / flat presets), else null = no binding.
    function __sg_varIdFor(layerIdx, prop) {
      var key = 'layer-' + layerIdx + ':' + prop;
      if (propOverrides[key]) return propOverrides[key];
      if (!presetIdx) return null;
      var layerVars = presetIdx.layers[layerIdx];
      if (!layerVars && layerIdx === 0) layerVars = presetIdx.flat;
      return layerVars && layerVars[prop] ? layerVars[prop] : null;
    }
    // Determine final layer count: max of node.effects, preset layers, and overrides
    var presetLayerKeys = presetIdx ? Object.keys(presetIdx.layers).map(function (k) { return parseInt(k, 10); }) : [];
    var overrideLayerKeys = [];
    var oKeys = Object.keys(propOverrides);
    for (var oi = 0; oi < oKeys.length; oi++) {
      var lm = oKeys[oi].match(/^layer-(\\d+):/);
      if (lm) overrideLayerKeys.push(parseInt(lm[1], 10));
    }
    var maxLayers = Math.max(node.effects.length, presetLayerKeys.length, overrideLayerKeys.length > 0 ? Math.max.apply(null, overrideLayerKeys) + 1 : 0);
    if (maxLayers === 0) continue;
    // Figma plugin API binds effect sub-properties via the effect's own boundVariables map,
    // NOT via node.setBoundVariable("effects.N.foo", ...). The setBoundVariable path silently
    // no-ops on nested effect fields. We build each effect object with boundVariables
    // populated inline, then assign the whole effects array at once.
    var fieldMap = { 'offset-x': 'offsetX', 'offset-y': 'offsetY', 'blur': 'radius', 'spread': 'spread', 'color': 'color' };
    var propNames = Object.keys(fieldMap);
    var newEffects = [];
    for (var li = 0; li < maxLayers; li++) {
      var srcEffect = node.effects[li] || null;
      var baseEffect = srcEffect ? JSON.parse(JSON.stringify(srcEffect)) : {
        type: 'DROP_SHADOW',
        color: { r: 0, g: 0, b: 0, a: 1 },
        offset: { x: 0, y: 0 },
        radius: 0,
        spread: 0,
        visible: true,
        blendMode: 'NORMAL',
      };
      var boundVars = Object.assign({}, baseEffect.boundVariables || {});
      for (var pj = 0; pj < propNames.length; pj++) {
        var prop = propNames[pj];
        var varId = __sg_varIdFor(li, prop);
        if (!varId) continue;
        boundVars[fieldMap[prop]] = { type: 'VARIABLE_ALIAS', id: varId };
      }
      baseEffect.boundVariables = boundVars;
      newEffects.push(baseEffect);
    }
    try {
      node.effects = newEffects;
      out.applied++;
    } catch (e) {
      out.errors.push({ nodeId: node.id, message: 'set effects: ' + (e && e.message ? e.message : String(e)) });
    }
  }
  return out;
}
`

const APPLY_TEXT_STYLE_TO_ALL_SOURCE = `
async function __sgApplyTextStyleToAll(rootNode, applyId, applyKey) {
  var out = { applied: 0, errors: [], resolvedVia: 'none' };
  if ((!applyId && !applyKey) || !rootNode) return out;
  // Resolution order: local id first (Figma accepts the file's own style id directly via
  // getStyleByIdAsync), key fallback via importStyleByKeyAsync for cross-file library styles.
  // We resolve to a finalId here and bind every TEXT node in the subtree with it.
  var finalId = null;
  if (typeof applyId === 'string' && applyId.length > 0) {
    try {
      var localStyle = await figma.getStyleByIdAsync(applyId);
      if (localStyle && localStyle.id) {
        finalId = localStyle.id;
        out.resolvedVia = 'local-id';
      }
    } catch (e) {
      // fall through to key import
    }
  }
  if (finalId === null && typeof applyKey === 'string' && applyKey.length > 0) {
    try {
      var imported = await figma.importStyleByKeyAsync(applyKey);
      if (imported && imported.id) {
        finalId = imported.id;
        out.resolvedVia = 'imported-key';
      }
    } catch (e) {
      out.errors.push({ nodeId: '', message: 'importStyleByKeyAsync failed: ' + (e && e.message ? e.message : String(e)) });
    }
  }
  if (finalId === null) {
    out.errors.push({ nodeId: '', message: 'could not resolve style id=' + String(applyId) + ' key=' + String(applyKey) });
    return out;
  }
  var textNodes = [];
  function __sg_collectText(n) {
    if (!n) return;
    if (n.type === 'TEXT') textNodes.push(n);
    var kids = n.children;
    if (kids && kids.length) {
      for (var i = 0; i < kids.length; i++) __sg_collectText(kids[i]);
    }
  }
  __sg_collectText(rootNode);
  for (var j = 0; j < textNodes.length; j++) {
    var tn = textNodes[j];
    try {
      await tn.setTextStyleIdAsync(finalId);
      out.applied++;
    } catch (e) {
      out.errors.push({ nodeId: tn.id, message: e && e.message ? e.message : String(e) });
    }
  }
  return out;
}
`

// ---------------------------------------------------------------------------
// Multi-state (componentSet) emitter — Step 3.2
// ---------------------------------------------------------------------------

const DEFAULT_STATE_KEY = 'Base'

export interface ComponentSetEmitterInput {
  readonly componentName: string
  readonly capture: WalkerCaptureResult
  /**
   * CSS-source aliases per state. Keyed by the canonical mode name (state's `stateKey` or
   * `DEFAULT_STATE_KEY` when null). When a state has no entry the emitter falls back to an
   * empty alias list — every binding then becomes a walker-only synthetic alias for that mode.
   */
  readonly aliasesByState: Readonly<Record<string, readonly AliasEntry[]>>
  readonly systemTokens: readonly SystemTokenManifestEntry[]
  /** Same semantics as `EmitterInput.applyToAllTextStyleId`. */
  readonly applyToAllTextStyleId?: string | null
  /** Same semantics as `EmitterInput.applyToAllTextStyleKey`. */
  readonly applyToAllTextStyleKey?: string | null
  /** Same semantics as `EmitterInput.elevationBindings`. */
  readonly elevationBindings?: readonly { signatureKey: string; presetKey: string | null; propertyOverrides: Readonly<Record<string, string>> }[]
  /** Same semantics as `EmitterInput.elevationPresets`. */
  readonly elevationPresets?: readonly DiscoveredElevationPreset[]
}

export interface ComponentSetEmitterResult {
  readonly payload: string
  readonly aliasCount: number
  readonly nodeCount: number
  readonly variantCount: number
  readonly modeOrder: readonly string[]
}

interface VariantSpec {
  readonly stateKey: string
  readonly root: BoundSpec
}

function modeNameOf(stateKey: string | null): string {
  return stateKey === null ? DEFAULT_STATE_KEY : stateKey
}

/**
 * Assemble a use_figma payload that produces a Figma componentSet with one variant per walker
 * state. Each variant runs through `decorate()` so its nodes carry boundVariables; aliases
 * referenced or synthesized across ALL variants are deduplicated by figmaPath (first occurrence
 * wins) and injected via `buildInjectAliasesScript` in a single-mode collection. State-distin-
 * guishing properties (rotation, x/y, etc.) are not in the alias descriptor set, so they
 * stay literal per variant and the visual states remain distinct.
 */
export function emitFigmaComponentSet(input: ComponentSetEmitterInput): ComponentSetEmitterResult {
  const { componentName, capture, aliasesByState, systemTokens } = input
  void systemTokens

  const modeOrder: string[] = capture.states.map((s) => modeNameOf(s.stateKey))
  const variants: VariantSpec[] = []
  let totalNodeCount = 0
  const allAliases = new Map<string, AliasEntry>()

  for (const state of capture.states) {
    const modeName = modeNameOf(state.stateKey)
    const decorated = decorate({
      componentName,
      walkerRoot: state.root,
      cssAliases: aliasesByState[modeName] ?? [],
    })
    variants.push({ stateKey: modeName, root: decorated.spec })
    totalNodeCount += decorated.nodeCount
    for (const a of decorated.referencedAliases) {
      if (!allAliases.has(a.figmaPath)) allAliases.set(a.figmaPath, a)
    }
    for (const a of decorated.syntheticAliases) {
      if (!allAliases.has(a.figmaPath)) allAliases.set(a.figmaPath, a)
    }
  }

  const aliasesUsed: readonly AliasEntry[] = Array.from(allAliases.values())
  const variableBlock =
    aliasesUsed.length > 0 ? wrapInIife(buildInjectAliasesScript(aliasesUsed)) : ''

  const componentSetSpec = {
    type: 'COMPONENT_SET',
    name: componentName,
    stateProperty: 'State',
    variants: variants.map((v) => ({ stateKey: v.stateKey, root: v.root })),
  }
  const specLiteral = JSON.stringify(componentSetSpec)
  const componentNameLiteral = JSON.stringify(componentName)
  const applyIdLiteral = JSON.stringify(input.applyToAllTextStyleId ?? null)
  const applyKeyLiteral = JSON.stringify(input.applyToAllTextStyleKey ?? null)
  const elevationBindingsLiteral = JSON.stringify(input.elevationBindings ?? [])
  const elevationPresetsLiteral = JSON.stringify(input.elevationPresets ?? [])
  const entry = `var __sg_result;
try {
  await Promise.all([
    figma.loadFontAsync({ family: 'Inter', style: 'Thin' }),
    figma.loadFontAsync({ family: 'Inter', style: 'ExtraLight' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Light' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Regular' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Medium' }),
    figma.loadFontAsync({ family: 'Inter', style: 'SemiBold' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Bold' }),
    figma.loadFontAsync({ family: 'Inter', style: 'ExtraBold' }),
    figma.loadFontAsync({ family: 'Inter', style: 'Black' }),
  ].map(function (p) { return p.catch(function () { return null; }); }));
  var __sg_totalPages = figma.root.children.length;
  var __sg_newPage = figma.createPage();
  __sg_newPage.name = (__sg_totalPages + 1) + ' — ' + ${componentNameLiteral};
  await figma.setCurrentPageAsync(__sg_newPage);
  __sg_result = __schwarzgewaltInterpretComponentSet(${specLiteral}, __sg_newPage);
  __sg_result.pageId = __sg_newPage.id;
  __sg_result.pageName = __sg_newPage.name;
  var __sg_setNode = await figma.getNodeByIdAsync(__sg_result.componentSetId);
  var __sg_textBindResult = await __sgApplyTextStyleToAll(__sg_setNode, ${applyIdLiteral}, ${applyKeyLiteral});
  __sg_result.textStyleApplied = __sg_textBindResult.applied;
  __sg_result.textStyleErrors = __sg_textBindResult.errors;
  __sg_result.textStyleResolvedVia = __sg_textBindResult.resolvedVia;
  var __sg_elevBindResult = await __sgApplyElevationToAll(__sg_setNode, ${elevationBindingsLiteral}, ${elevationPresetsLiteral});
  __sg_result.elevationApplied = __sg_elevBindResult.applied;
  __sg_result.elevationErrors = __sg_elevBindResult.errors;
} catch (e) {
  __sg_result = { error: 'interpreter: ' + (e && e.message ? e.message : String(e)), stack: e && e.stack ? String(e.stack) : null };
}
return __sg_result;`

  const payload = [variableBlock, FIGMA_INTERPRETER_SOURCE, APPLY_TEXT_STYLE_TO_ALL_SOURCE, APPLY_ELEVATION_TO_ALL_SOURCE, entry]
    .filter((segment) => segment.length > 0)
    .join('\n')

  return {
    payload,
    aliasCount: aliasesUsed.length,
    nodeCount: totalNodeCount,
    variantCount: variants.length,
    modeOrder,
  }
}
