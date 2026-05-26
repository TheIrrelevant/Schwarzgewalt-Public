/**
 * @file discover-elevation-tokens -- builds a use_figma payload that returns the current Figma
 *       file's elevation-related variables grouped into selectable presets. Detects which
 *       treatment is active (neumorphism > glassmorphism > flat/default elevation) by
 *       inspecting variable namespace presence, and returns a structured tree the Elevation
 *       tab consumes for its picker.
 * @module engine/custom-component/phase3-content/discover-elevation-tokens
 * @category engine
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 -- treatment-aware preset extraction (neumorphism / glassmorphism / default)
 */

/**
 * Single Figma variable resolved into the shape the Elevation picker needs.
 */
export interface DiscoveredElevationVariable {
  /** Local variable id (`VariableID:...`). Used for `setBoundVariable`. */
  readonly id: string
  /** Full variable path -- e.g. `neumorphism/i0/raised/depth-1/layer-0/color`. */
  readonly path: string
  /** Last path segment -- e.g. `color`, `offset-x`, `blur`. */
  readonly leaf: string
  /** Figma resolved type. We only care about COLOR and FLOAT for elevation effects. */
  readonly resolvedType: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN'
  /**
   * Concrete value resolved from the variable's first mode (Figma free plan = single mode).
   * COLOR -> `{r,g,b,a}` with channels 0..1. FLOAT -> number. Variable aliases are resolved
   * one level so chained variables surface their target's value, not the alias placeholder.
   * `null` when value can't be resolved (alias chain depth > 1, deleted target, etc.).
   */
  readonly value: number | { readonly r: number; readonly g: number; readonly b: number; readonly a: number } | null
}

/**
 * A single selectable preset in the Elevation picker. Variables under the same preset prefix
 * collapse here -- the picker shows `presetKey` as the row label and binds every entry in
 * `variables` to the matching effect sub-property when applied.
 */
export interface DiscoveredElevationPreset {
  /** Display name -- the preset's path prefix without the trailing layer/property part. */
  readonly presetKey: string
  /** Variables that belong to this preset (one per layer x property). */
  readonly variables: readonly DiscoveredElevationVariable[]
}

export type DiscoveredTreatment = 'neumorphism' | 'glassmorphism' | 'elevation' | 'none'

export interface DiscoveredElevationTokens {
  /**
   * Active treatment detected in the file. Priority order: neumorphism > glassmorphism >
   * default elevation (`elevation/*`). `none` when nothing matches.
   */
  readonly treatment: DiscoveredTreatment
  /** Presets the user can choose between for this treatment. */
  readonly presets: readonly DiscoveredElevationPreset[]
  /**
   * EVERY local DS variable in the file. The Step 6 per-sub-property picker uses this --
   * scoped to COLOR for a `color` slot, FLOAT for `offset-x` / `offset-y` / `blur` /
   * `spread` -- so the user can override any preset variable with any DS token.
   */
  readonly allVariables: readonly DiscoveredElevationVariable[]
}

/**
 * Pure script string the use_figma bridge executes. Auto-wrapped in `async function` by the
 * sandbox, so top-level `await` + `return` are legal here.
 *
 * The script walks every local variable collection in the file. For each variable:
 *   - Normalise its name (Figma stores variables with `/` separators).
 *   - Track presence of three known namespaces: `neumorphism/`, `glassmorphism/`, `elevation/`.
 *   - Group variables by the preset prefix (everything up to but not including the trailing
 *     `layer-N/property` for neumorphism, or `property` for flat `elevation/N/*`).
 *   - Pick the active treatment by priority and return that treatment's presets.
 *
 * Returned shape matches `DiscoveredElevationTokens`. Errors throw -- the caller surfaces them.
 */
export const DISCOVER_ELEVATION_TOKENS_SCRIPT = `
// Pull every local variable in one call -- collection iteration + per-id async fetch hangs
// on large DS files (neumorphism alone is ~985 vars). getLocalVariablesAsync gives the full
// list synchronously after one round-trip.
var __sg_vars = await figma.variables.getLocalVariablesAsync();
var __sg_collections = await figma.variables.getLocalVariableCollectionsAsync();
var __sg_defaultModeByCollection = {};
for (var __sg_ci = 0; __sg_ci < __sg_collections.length; __sg_ci++) {
  var __sg_col = __sg_collections[__sg_ci];
  __sg_defaultModeByCollection[__sg_col.id] = __sg_col.defaultModeId;
}
// Build an id -> variable map so alias chains can resolve without extra round-trips.
var __sg_byId = {};
for (var __sg_mi = 0; __sg_mi < __sg_vars.length; __sg_mi++) __sg_byId[__sg_vars[__sg_mi].id] = __sg_vars[__sg_mi];

function __sg_resolveValue(v) {
  if (!v) return null;
  var modeId = __sg_defaultModeByCollection[v.variableCollectionId];
  if (!modeId) return null;
  var raw = v.valuesByMode ? v.valuesByMode[modeId] : null;
  if (raw === null || raw === undefined) return null;
  // One level of alias resolution.
  if (raw && typeof raw === 'object' && raw.type === 'VARIABLE_ALIAS' && raw.id) {
    var target = __sg_byId[raw.id];
    if (!target) return null;
    var tmode = __sg_defaultModeByCollection[target.variableCollectionId];
    if (!tmode) return null;
    var traw = target.valuesByMode ? target.valuesByMode[tmode] : null;
    if (traw === null || traw === undefined) return null;
    if (traw && typeof traw === 'object' && traw.type === 'VARIABLE_ALIAS') return null;
    return traw;
  }
  return raw;
}

var __sg_allVars = [];
for (var __sg_vi = 0; __sg_vi < __sg_vars.length; __sg_vi++) {
  var __sg_v = __sg_vars[__sg_vi];
  if (!__sg_v) continue;
  var __sg_name = __sg_v.name;
  // Keep every DS variable -- presets bucket still filters to elevation namespaces, but the
  // per-sub-property picker (Step 6) needs to browse the whole DS.
  var __sg_parts = __sg_name.split('/');
  var __sg_leaf = __sg_parts[__sg_parts.length - 1];
  __sg_allVars.push({
    id: __sg_v.id,
    path: __sg_name,
    leaf: __sg_leaf,
    resolvedType: __sg_v.resolvedType,
    value: __sg_resolveValue(__sg_v),
  });
}

// Group by preset prefix per namespace.
//   neumorphism/<int>/<mode>/depth-<n>/layer-<m>/<prop>  -> presetKey = neumorphism/<int>/<mode>/depth-<n>
//   elevation/<level>/<prop>                              -> presetKey = elevation/<level>
//   glassmorphism/<layer>/<...>                           -> presetKey = glassmorphism (single bucket for now)
function __sg_presetKeyFor(path) {
  if (path.indexOf('neumorphism/') === 0) {
    var m = path.match(/^(neumorphism\\/[^/]+\\/[^/]+\\/depth-[^/]+)\\//);
    if (m) return m[1];
    return null;
  }
  if (path.indexOf('elevation/') === 0) {
    var e = path.match(/^(elevation\\/[^/]+)\\//);
    if (e) return e[1];
    return null;
  }
  if (path.indexOf('glassmorphism/') === 0) {
    // Glassmorphism is multi-layer; we keep it as a single bucket so the picker can show
    // it as one preset. Per-sub-property override (Step 6) reaches the individual vars.
    return 'glassmorphism';
  }
  return null;
}

var __sg_byTreatment = { neumorphism: {}, glassmorphism: {}, elevation: {} };
for (var __sg_ai = 0; __sg_ai < __sg_allVars.length; __sg_ai++) {
  var __sg_var = __sg_allVars[__sg_ai];
  var __sg_pk = __sg_presetKeyFor(__sg_var.path);
  if (__sg_pk === null) continue;
  var __sg_treat = null;
  if (__sg_var.path.indexOf('neumorphism/') === 0) __sg_treat = 'neumorphism';
  else if (__sg_var.path.indexOf('glassmorphism/') === 0) __sg_treat = 'glassmorphism';
  else if (__sg_var.path.indexOf('elevation/') === 0) __sg_treat = 'elevation';
  if (__sg_treat === null) continue;
  var __sg_bucket = __sg_byTreatment[__sg_treat];
  if (!__sg_bucket[__sg_pk]) __sg_bucket[__sg_pk] = [];
  __sg_bucket[__sg_pk].push(__sg_var);
}

function __sg_toPresets(bucket) {
  var __sg_keys = Object.keys(bucket).sort();
  var __sg_out = [];
  for (var __sg_ki = 0; __sg_ki < __sg_keys.length; __sg_ki++) {
    __sg_out.push({ presetKey: __sg_keys[__sg_ki], variables: bucket[__sg_keys[__sg_ki]] });
  }
  return __sg_out;
}

var __sg_active = 'none';
var __sg_presets = [];
if (Object.keys(__sg_byTreatment.neumorphism).length > 0) {
  __sg_active = 'neumorphism';
  __sg_presets = __sg_toPresets(__sg_byTreatment.neumorphism);
} else if (Object.keys(__sg_byTreatment.glassmorphism).length > 0) {
  __sg_active = 'glassmorphism';
  __sg_presets = __sg_toPresets(__sg_byTreatment.glassmorphism);
} else if (Object.keys(__sg_byTreatment.elevation).length > 0) {
  __sg_active = 'elevation';
  __sg_presets = __sg_toPresets(__sg_byTreatment.elevation);
}

return {
  treatment: __sg_active,
  presets: __sg_presets,
  allVariables: __sg_allVars,
};
`.trim()
