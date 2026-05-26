/**
 * @file Glassmorphism component builder -- applies the 4-effect stack to DS components
 * @module engine/Style/Treatment/Glassmorphism/glass-component-builder
 * @category engine
 * @depends Library/Style/glassmorphism/recipe-*.json (v3 schema)
 * @depends Library/Style/glassmorphism/glassmorphism-tokens.json (v5 schema)
 * @depends engine/figma/use-figma-runner
 * @description
 *   Walks every COMPONENT_SET in the document, matches each one against the 6 v3 recipes
 *   (control/contained/inline/overlay/persistent/none), and for every variant writes the
 *   stacked composition: FILL + GLASS + TEXTURE + INNER_SHADOW + DROP_SHADOW.
 *
 *   Field write contracts:
 *     - FILL: SolidPaint with boundVariables.color -> state.color (Glassmorphism/Color/color-N).
 *             opacity stays 1 (alpha baked into the COLOR token).
 *     - GLASS: literal values only (plugin API does not accept variable binding on glass sub-properties).
 *             refraction / dispersion / splay / lightIntensity = UI value / 100 (FIELD_SCALE).
 *             depth, lightAngle, radius (= frost) raw.
 *     - TEXTURE: literal values only (radius, noiseSize, clipToShape=false).
 *     - INNER_SHADOW: 5 fields (color, offsetX, offsetY, radius=blur, spread) bound via
 *                     setBoundVariableForEffect to Glassmorphism/{Family}/{size}/inner-shadow/{field}.
 *     - DROP_SHADOW: same pattern targeting drop-shadow alias.
 *
 *   Resolution per variant:
 *     1. Component name (PascalCase) -> snake_case key (Button -> button, IconButton -> icon_button).
 *     2. Find recipe whose appliesTo[] contains the key. If none, skip the component set.
 *     3. If recipe.skip === true and no componentOverrides[key], skip.
 *     4. componentOverride.family / .size / .sizeMap take precedence over recipe defaults.
 *     5. Parse variant name into {State, Size, ...} property map. Match Size against override.sizeMap
 *        (if defined) or use override.size / recipe.defaultSize. Match State against recipe.states.
 *     6. State in recipe.unsupportedStates -> skip variant.
 *     7. Build effect stack from resolved cell + apply.
 *
 *   Out of scope right now: carrier sub-nodes (switch Track+Thumb, progress_bar Track+Indicator),
 *   contextOverrides (dialog, scrolled), focusRing visual treatment. These will be filled in once
 *   the root-target path is verified live.
 */

import recipeNone from '../../../../../Library/Style/glassmorphism/recipe-none.json'
import recipeInline from '../../../../../Library/Style/glassmorphism/recipe-inline.json'
import recipeControl from '../../../../../Library/Style/glassmorphism/recipe-control.json'
import recipeContained from '../../../../../Library/Style/glassmorphism/recipe-contained.json'
import recipePersistent from '../../../../../Library/Style/glassmorphism/recipe-persistent.json'
import recipeOverlay from '../../../../../Library/Style/glassmorphism/recipe-overlay.json'
import tokenJson from '../../../../../Library/Style/glassmorphism/glassmorphism-tokens.json'
import type { CallUseFigma } from '../../../figma/use-figma-runner'


// ---------------------------------------------------------------------------
// Recipe v3.1 schema -- ported neumorphism override field set into glass vocabulary.
// All new fields are optional; v3 recipes still type-check.
// ---------------------------------------------------------------------------

interface StateSpec {
  readonly color: string
  readonly focusRing?: boolean
}

/** {family, size, state} triple. Used by dualCarrier, carrierCellByChecked, itemStatePolicy, etc. */
interface CellSpec {
  readonly family: string
  readonly size: string
  readonly state: string
  readonly color?: string
  readonly carrierName?: string
  readonly applyOnStates?: readonly string[]
}

interface DualCarrier {
  readonly track: CellSpec & { readonly node: string }
  readonly thumb?: CellSpec & { readonly node: string }
  readonly indicator?: CellSpec & { readonly node: string }
}

type CarrierMap = string | Readonly<Record<string, string>>

interface FocusStyleBlock {
  readonly default?: string
  readonly componentOverrides?: Readonly<Record<string, string>>
}

interface ShadowElevationOverride {
  readonly inner?: string
  readonly drop?: string
}

interface ItemStatePolicyEntry {
  readonly cell: CellSpec | null
  readonly focusRing?: string
  readonly opacity?: number
}

interface AppearancePolicy {
  readonly rootNeutral?: boolean
  readonly semanticDistribution?: readonly string[]
}

interface ContextOverrideEntry {
  readonly family?: string
  readonly size?: string
  readonly color?: string
  readonly shadowElevationOverride?: ShadowElevationOverride
  readonly cell?: CellSpec
}

/** Deprecated v3 carrier shape; superseded by DualCarrier. Kept optional for stragglers. */
interface CarrierSpec {
  readonly node: string
  readonly color?: string
}

interface ComponentOverride {
  // v3 core
  readonly family?: string
  readonly size?: string
  readonly sizeMap?: Readonly<Record<string, string>>
  readonly defaultAngle?: string

  // v3 deprecated (superseded by dualCarrier + rootFillPolicy)
  readonly rootEffect?: boolean
  readonly carriers?: readonly CarrierSpec[]

  // v3.1 root-targeting policy
  readonly action?: 'skip'
  readonly rootFillPolicy?: 'transparent' | 'none'
  readonly rootRole?: 'layout-container'
  readonly rootNeutral?: boolean
  readonly skipFillForAppearances?: readonly string[]
  /** When true, ALL specs emitted for this component get skipFill=true (only effects, never fill).
   *  Used when the carrier already owns its own fill setup (e.g. avatar_group MoreIndicator with
   *  contrast text). */
  readonly skipFillAlways?: boolean
  /** When true, the apply script walks variant descendants and binds TEXT fills + VECTOR fills/strokes
   *  to `{componentKey}/{appearance}/[state/]{text|icon}` tokens -- moving the semantic identity from
   *  the bg fill to the content channels. Mirrors neumorphism rebindContentChannels(). */
  readonly rebindContentChannels?: boolean
  /** Variant skip-list keyed by Appearance/Tone/Emphasis/Kind value (lowercased compare).
   *  When the variant's appearance matches, NO effects, NO fill, NO rebind are emitted. */
  readonly skipTreatmentForAppearances?: readonly string[]

  // v3.1 carrier targeting (single semantic node)
  readonly semanticCarrier?: CarrierMap
  readonly secondaryCarrier?: CarrierMap
  readonly carrierName?: string
  readonly carrierCell?: CellSpec

  // v3.1 dual-carrier (Switch Track/Thumb, progress_bar Track/Indicator, Range Track/Thumb)
  readonly dualCarrier?: DualCarrier
  readonly statePriority?: string
  readonly sizeAwareTuning?: boolean

  // v3.1 checked-state carrier (Checkbox/Radio)
  readonly carrierCellByChecked?: Readonly<Record<string, CellSpec>>

  // v3.1 special-iteration logic flags
  readonly tabItemLogic?: boolean
  readonly activeTabCell?: CellSpec
  readonly inactiveTabCell?: CellSpec
  readonly stepperIndicatorLogic?: boolean
  readonly stepCellByProgress?: Readonly<Record<string, CellSpec>>
  readonly itemRowStyle?: string
  readonly itemCell?: CellSpec
  readonly itemStatePolicy?: Readonly<Record<string, ItemStatePolicyEntry>>
  readonly qualityCenter?: string | readonly string[]

  // v3.1 surface-child targeting (Popover/Menu/Card)
  readonly surfaceFillNodes?: readonly string[]
  readonly targetChild?: string
  readonly skipNodes?: readonly string[]
  readonly stateDominance?: Readonly<Record<string, { readonly dominant: string }>>

  // v3.1 overlay-specific
  readonly positionLightAngle?: Readonly<Record<string, number>>
  readonly shadowElevationOverride?: ShadowElevationOverride
  readonly appearancePolicy?: AppearancePolicy

  // v3.1 inline-specific (tag)
  readonly borderPolicy?: { readonly semantic: boolean; readonly token: string }
  readonly actionSlot?: { readonly present: boolean; readonly treatment: string }

  // v3.1 misc (none recipe)
  readonly inverseException?: { readonly hasRootFill: boolean; readonly resolution: string; readonly note?: string }
  readonly separatorVisibility?: string
  readonly collapseIndicator?: string
  readonly semanticModel?: string

  // v3.1 per-component context overrides (dialog.elevatedSeparation, etc.)
  readonly contextOverrides?: Readonly<Record<string, ContextOverrideEntry>>
}

interface Recipe {
  readonly schemaVersion: number
  readonly surfaceRole: string
  readonly treatment: 'glassmorphism'
  readonly appliesTo: readonly string[]
  readonly targetNode?: string
  readonly defaultAngle?: string
  readonly defaultFamily?: string
  readonly defaultSize?: string
  readonly states?: Readonly<Record<string, StateSpec>>
  readonly contextOverrides?: Readonly<Record<string, StateSpec | ContextOverrideEntry>>
  readonly unsupportedStates?: readonly string[]
  readonly componentOverrides?: Readonly<Record<string, ComponentOverride>>
  readonly focusStyle?: FocusStyleBlock
  readonly skip?: boolean
}

const RECIPES: readonly Recipe[] = [
  recipeNone as unknown as Recipe,
  recipeInline as unknown as Recipe,
  recipeControl as unknown as Recipe,
  recipeContained as unknown as Recipe,
  recipePersistent as unknown as Recipe,
  recipeOverlay as unknown as Recipe,
]


// ---------------------------------------------------------------------------
// Token v5 schema (subset used at build time)
// ---------------------------------------------------------------------------

interface FamilyGlass {
  readonly refraction: number
  readonly dispersion: number
  readonly splay: number
  readonly depth: number
  readonly frost: number
}

interface FamilySize {
  readonly texture: { readonly radius: number; readonly noise: number }
  readonly innerShadowTier: number
  readonly dropShadowTier: number
}

interface FamilyManifest {
  readonly defaultAngle: string
  readonly defaultIntensity: number
  readonly glass: FamilyGlass
  readonly sizes: Readonly<Record<string, FamilySize>>
}

const FAMILIES = (tokenJson as unknown as {
  families: Readonly<Record<string, FamilyManifest>>
  angles: Readonly<Record<string, number>>
}).families

const ANGLES = (tokenJson as unknown as { angles: Readonly<Record<string, number>> }).angles


// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

function pascalToSnake(name: string): string {
  // Button -> button, IconButton -> icon_button, AvatarGroup -> avatar_group
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .toLowerCase()
}

function findRecipe(componentKey: string): Recipe | null {
  for (const r of RECIPES) {
    if (r.appliesTo.includes(componentKey)) return r
  }
  return null
}

function parseVariantProps(variantName: string): Readonly<Record<string, string>> {
  // "Size=md, State=Default, Appearance=primary" -> { Size: "md", State: "Default", ... }
  const out: Record<string, string> = {}
  for (const part of variantName.split(',')) {
    const trimmed = part.trim()
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx <= 0) continue
    out[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim()
  }
  return out
}

/** Case-insensitive lookup for a variant prop. Returns lowercased value or null. */
function getVariantProp(
  variantProps: Readonly<Record<string, string>>,
  key: string,
): string | null {
  const lowerKey = key.toLowerCase()
  for (const k of Object.keys(variantProps)) {
    if (k.toLowerCase() === lowerKey) return variantProps[k].toLowerCase()
  }
  return null
}

/** Resolves appearance via Appearance / Tone / Emphasis / Kind axis aliases. Lowercased or null. */
function parseAppearanceProp(variantProps: Readonly<Record<string, string>>): string | null {
  for (const axis of ['Appearance', 'Tone', 'Emphasis', 'Kind']) {
    const v = getVariantProp(variantProps, axis)
    if (v) return v
  }
  return null
}

/** Returns 'true' | 'false' | 'indeterminate' | null from a Checked= variant prop. */
function parseCheckedProp(variantProps: Readonly<Record<string, string>>): string | null {
  return getVariantProp(variantProps, 'Checked')
}

/** Returns the Progress= variant value (e.g. 'current' | 'completed' | 'upcoming') or null. */
function parseProgressProp(variantProps: Readonly<Record<string, string>>): string | null {
  return getVariantProp(variantProps, 'Progress')
}

/** Returns the Position= variant value ('top' | 'bottom' | 'left' | 'right') or null. */
function parsePositionProp(variantProps: Readonly<Record<string, string>>): string | null {
  return getVariantProp(variantProps, 'Position')
}

/** True when the recipe's override declares the current appearance is skip-fill-protected (Button primary/danger etc.). */
function shouldSkipFillForAppearance(
  override: ComponentOverride | undefined,
  appearance: string | null,
): boolean {
  if (!override?.skipFillForAppearances || !appearance) return false
  for (const a of override.skipFillForAppearances) {
    if (a.toLowerCase() === appearance) return true
  }
  return false
}

/**
 * Resolves a CellSpec ({family, size, state}) from a recipe into a full ResolvedCell.
 * Used by carrier paths (dualCarrier, carrierCellByChecked, itemStatePolicy, stepCellByProgress, etc.)
 * so they can share the same effect-spec emission as the root-apply path.
 *
 * Returns null when the cell references unknown family/size or unknown state in the recipe.
 */
function resolveCellFromSpec(spec: CellSpec, recipe: Recipe): ResolvedCell | null {
  const family = spec.family
  const familyEntry = FAMILIES[family]
  if (!familyEntry) return null

  const sizeEntry = familyEntry.sizes[spec.size]
  if (!sizeEntry) return null

  // Color: explicit on CellSpec wins; else look up via recipe state map.
  let colorTokenName: string | undefined = spec.color
  if (!colorTokenName) {
    const stateSpec = recipe.states?.[spec.state]
    colorTokenName = stateSpec?.color
  }
  if (!colorTokenName) return null

  const angleName = recipe.defaultAngle ?? familyEntry.defaultAngle ?? 'top-left'
  const angleDegrees = ANGLES[angleName] ?? 315

  return {
    family,
    size: spec.size,
    state: spec.state,
    colorTokenName,
    angleDegrees,
    intensity: familyEntry.defaultIntensity,
    glass: familyEntry.glass,
    texture: sizeEntry.texture,
    innerShadowTier: sizeEntry.innerShadowTier,
    dropShadowTier: sizeEntry.dropShadowTier,
  }
}

interface ResolvedCell {
  readonly family: string
  readonly size: string
  readonly state: string
  readonly colorTokenName: string
  readonly angleDegrees: number
  readonly intensity: number
  readonly glass: FamilyGlass
  readonly texture: { readonly radius: number; readonly noise: number }
  readonly innerShadowTier: number
  readonly dropShadowTier: number
}

interface ResolveContext {
  readonly recipe: Recipe
  readonly componentKey: string
  readonly variantProps: Readonly<Record<string, string>>
}

function resolveCell(ctx: ResolveContext): ResolvedCell | null {
  const { recipe, componentKey, variantProps } = ctx
  const override = recipe.componentOverrides?.[componentKey]

  // State (default if no State variant prop)
  const stateRaw = (variantProps['State'] || 'default').toLowerCase()
  const state = stateRaw
  if (recipe.unsupportedStates?.includes(state)) return null
  const stateSpec = recipe.states?.[state]
  if (!stateSpec) return null

  // Family
  const family = override?.family ?? recipe.defaultFamily ?? 'Liquid'
  const familyEntry = FAMILIES[family]
  if (!familyEntry) return null

  // Size
  let size: string
  const variantSizeProp = variantProps['Size']?.toLowerCase()
  if (override?.sizeMap && variantSizeProp && override.sizeMap[variantSizeProp]) {
    size = override.sizeMap[variantSizeProp]
  } else if (override?.size) {
    size = override.size
  } else {
    size = recipe.defaultSize ?? 'm'
  }
  const sizeEntry = familyEntry.sizes[size]
  if (!sizeEntry) return null

  // Angle / Intensity (recipe-level only; per-state intensity removed in v3)
  const angleName = recipe.defaultAngle ?? familyEntry.defaultAngle ?? 'top-left'
  const angleDegrees = ANGLES[angleName] ?? 315
  const intensity = familyEntry.defaultIntensity

  return {
    family,
    size,
    state,
    colorTokenName: stateSpec.color,
    angleDegrees,
    intensity,
    glass: familyEntry.glass,
    texture: sizeEntry.texture,
    innerShadowTier: sizeEntry.innerShadowTier,
    dropShadowTier: sizeEntry.dropShadowTier,
  }
}


// ---------------------------------------------------------------------------
// Effect spec (pure)
// ---------------------------------------------------------------------------

interface EffectSpec {
  /** When targetMode='descendant', this is the parent to descend; carrier name selects the actual target. */
  readonly nodeId: string
  readonly fillColorVarName: string
  readonly glass: {
    readonly refraction: number
    readonly dispersion: number
    readonly splay: number
    readonly depth: number
    readonly frost: number
    readonly intensity: number
    readonly lightAngle: number
  }
  readonly texture: { readonly radius: number; readonly noise: number }
  readonly innerShadowAliasBase: string
  readonly dropShadowAliasBase: string
  /**
   * 'self': target nodeId directly (default).
   * 'descendant': look up carrierName recursively under nodeId (first match wins).
   * 'descendants-all': apply the same effect cell to EVERY descendant whose name === carrierName.
   */
  readonly targetMode?: 'self' | 'descendant' | 'descendants-all'
  readonly carrierName?: string
  /** When true, the apply script writes effects but leaves node.fills untouched (preserves appearance color). */
  readonly skipFill?: boolean
}

interface RootClearSpec {
  readonly nodeId: string
  /** When true, apply script also resets node.fills = []. Default = false (effects only). */
  readonly clearFill?: boolean
}

/**
 * Content-channel rebind directive. Apply script walks parent's descendants and rebinds:
 *   - TEXT fills -> textTokenCandidates (first existing wins)
 *   - VECTOR + BOOLEAN_OPERATION fills + strokes -> iconTokenCandidates
 * Skips when no candidate token exists in the DS.
 */
interface ContentRebindSpec {
  readonly parentNodeId: string
  readonly textTokenCandidates: readonly string[]
  readonly iconTokenCandidates: readonly string[]
}

/**
 * Stepper-specific spec: descends into the named carrier (e.g. "IndicatorRow"), iterates each
 * direct child (= step indicator), and applies cellCurrent/Completed/Upcoming based on the
 * indicator's index vs currentIndex (parsed from Progress= variant prop).
 */
interface StepperSpec {
  readonly parentNodeId: string
  readonly carrierName: string
  readonly currentIndex: number
  readonly cellCurrent: Omit<EffectSpec, 'nodeId' | 'targetMode' | 'carrierName'>
  readonly cellCompleted: Omit<EffectSpec, 'nodeId' | 'targetMode' | 'carrierName'>
  readonly cellUpcoming: Omit<EffectSpec, 'nodeId' | 'targetMode' | 'carrierName'>
}

function effectSpec(nodeId: string, cell: ResolvedCell): EffectSpec {
  return {
    nodeId,
    fillColorVarName: cell.colorTokenName,
    glass: {
      refraction: cell.glass.refraction,
      dispersion: cell.glass.dispersion,
      splay: cell.glass.splay,
      depth: cell.glass.depth,
      frost: cell.glass.frost,
      intensity: cell.intensity,
      lightAngle: cell.angleDegrees,
    },
    texture: cell.texture,
    innerShadowAliasBase: `Glassmorphism/${cell.family}/${cell.size}/inner-shadow`,
    dropShadowAliasBase: `Glassmorphism/${cell.family}/${cell.size}/drop-shadow`,
  }
}

/**
 * Builds a content-rebind directive for components opted in via override.rebindContentChannels.
 *
 * SWAP CONTRACT (neumorphism pattern): the OLD bg fill token (`{component}/{appearance}/fill`)
 * holds the semantic color. When glass neutralizes the bg, that semantic color must MIGRATE to
 * the content channels (text + icon). The existing `text`/`icon` tokens are typically the
 * on-fill contrast color (e.g. white on blue) -- rebinding to those would leave the content
 * looking identical to before, so they are only used as a last-resort fallback.
 */
function makeContentRebindSpec(
  override: ComponentOverride | undefined,
  variant: { readonly id: string; readonly name: string },
  variantProps: Readonly<Record<string, string>>,
  componentKey: string,
): ContentRebindSpec | null {
  if (override?.rebindContentChannels !== true) return null
  const appearance = parseAppearanceProp(variantProps)
  if (!appearance) return null
  const state = (getVariantProp(variantProps, 'State') ?? 'default')

  // Both text and icon channels rebind to the appearance's FILL token (carries the semantic color).
  const semanticColorCandidates = [
    `${componentKey}/${appearance}/${state}/fill`,
    `${componentKey}/${appearance}/fill`,
  ]
  return {
    parentNodeId: variant.id,
    textTokenCandidates: semanticColorCandidates,
    iconTokenCandidates: semanticColorCandidates,
  }
}

/**
 * Reads a context variant prop (Context= / Scroll= / Scrolled= / Separation=, in that order)
 * and applies the matching contextOverride to the resolved cell. Per-component override
 * contextOverrides wins over recipe-level contextOverrides.
 *
 * Context overrides can swap family, size, color, and inner/drop shadow alias bases.
 * Returns the new cell + any context-level shadow alias overrides (applied later via the
 * spec's innerShadowAliasBase / dropShadowAliasBase fields).
 *
 * Pure: returns new objects, never mutates input.
 */
function applyContextOverride(
  cell: ResolvedCell,
  override: ComponentOverride | undefined,
  recipe: Recipe,
  variantProps: Readonly<Record<string, string>>,
): { readonly cell: ResolvedCell; readonly shadowAliasOverride: ShadowElevationOverride | null } {
  const contextProp =
    getVariantProp(variantProps, 'Context') ??
    getVariantProp(variantProps, 'Scroll') ??
    getVariantProp(variantProps, 'Scrolled') ??
    getVariantProp(variantProps, 'Separation')
  if (!contextProp) return { cell, shadowAliasOverride: null }

  const ctxRaw =
    override?.contextOverrides?.[contextProp] ??
    recipe.contextOverrides?.[contextProp]
  if (!ctxRaw) return { cell, shadowAliasOverride: null }

  // Both StateSpec and ContextOverrideEntry may show up here. Read defensively.
  const ctx = ctxRaw as ContextOverrideEntry & { readonly color?: string }

  let result = cell

  if (ctx.family) {
    const fe = FAMILIES[ctx.family]
    if (fe) {
      result = {
        ...result,
        family: ctx.family,
        glass: fe.glass,
        intensity: fe.defaultIntensity,
      }
    }
  }

  if (ctx.size) {
    const fe = FAMILIES[result.family]
    const se = fe?.sizes[ctx.size]
    if (se) {
      result = {
        ...result,
        size: ctx.size,
        texture: se.texture,
        innerShadowTier: se.innerShadowTier,
        dropShadowTier: se.dropShadowTier,
      }
    }
  }

  if (ctx.color) {
    result = { ...result, colorTokenName: ctx.color }
  }

  return { cell: result, shadowAliasOverride: ctx.shadowElevationOverride ?? null }
}

/**
 * Applies polish-level overrides that mutate a fully-resolved EffectSpec:
 *   - positionLightAngle: per-position lightAngle override (tooltip / popover refraction direction).
 *   - shadowElevationOverride: replaces inner/drop shadow alias base (tooltip shadowReduction).
 *
 * Pure: returns a new EffectSpec, never mutates input.
 */
function applyPolishOverrides(
  spec: EffectSpec,
  override: ComponentOverride | undefined,
  variantProps: Readonly<Record<string, string>>,
): EffectSpec {
  let result = spec

  const positionMap = override?.positionLightAngle
  if (positionMap) {
    const pos = parsePositionProp(variantProps)
    if (pos && Object.prototype.hasOwnProperty.call(positionMap, pos)) {
      result = {
        ...result,
        glass: { ...result.glass, lightAngle: Number(positionMap[pos]) },
      }
    }
  }

  const shadowOvr = override?.shadowElevationOverride
  if (shadowOvr) {
    if (shadowOvr.inner) result = { ...result, innerShadowAliasBase: shadowOvr.inner }
    if (shadowOvr.drop) result = { ...result, dropShadowAliasBase: shadowOvr.drop }
  }

  return result
}

/**
 * Emits two descendants-all specs for tabItemLogic (Tabs / Pagination):
 * apply activeTabCell to every "ActiveTab"-named descendant and inactiveTabCell to every
 * "InactiveTab"-named descendant. Root cleared via rootFillPolicy.
 *
 * Returns null when override has no tabItemLogic flag or required cells are missing.
 */
function emitTabItemSpecs(
  override: ComponentOverride | undefined,
  variant: { readonly id: string; readonly name: string },
  variantProps: Readonly<Record<string, string>>,
  recipe: Recipe,
): { readonly clears: readonly RootClearSpec[]; readonly specs: readonly EffectSpec[] } | null {
  if (!override?.tabItemLogic) return null
  if (!override.activeTabCell || !override.inactiveTabCell) return null
  const activeName = override.activeTabCell.carrierName ?? 'ActiveTab'
  const inactiveName = override.inactiveTabCell.carrierName ?? 'InactiveTab'

  const activeResolved = resolveCellFromSpec(override.activeTabCell, recipe)
  const inactiveResolved = resolveCellFromSpec(override.inactiveTabCell, recipe)
  if (!activeResolved || !inactiveResolved) return null

  const appearance = parseAppearanceProp(variantProps)
  const skipFill = shouldSkipFillForAppearance(override, appearance)

  const clears: RootClearSpec[] = []
  if (override.rootFillPolicy === 'transparent' || override.rootFillPolicy === 'none') {
    clears.push({ nodeId: variant.id })
  }

  const specs: EffectSpec[] = [
    { ...effectSpec(variant.id, activeResolved),   targetMode: 'descendants-all', carrierName: activeName,   skipFill },
    { ...effectSpec(variant.id, inactiveResolved), targetMode: 'descendants-all', carrierName: inactiveName, skipFill },
  ]
  return { clears, specs }
}

/**
 * Emits an itemStatePolicy spec (Sidebar): the variant's State= prop selects an entry from
 * override.itemStatePolicy.{state}; if its cell is non-null, apply the cell to every
 * descendant named override.qualityCenter (e.g. "SidebarItem"). Root is NOT cleared --
 * the sidebar chrome surface still carries its own glass.
 *
 * Returns null when override has no itemStatePolicy, no qualityCenter, or the state entry
 * declares no cell.
 */
function emitItemStatePolicySpecs(
  override: ComponentOverride | undefined,
  variant: { readonly id: string; readonly name: string },
  variantProps: Readonly<Record<string, string>>,
  recipe: Recipe,
): { readonly clears: readonly RootClearSpec[]; readonly specs: readonly EffectSpec[] } | null {
  if (!override?.itemStatePolicy || !override.qualityCenter) return null

  const variantState = getVariantProp(variantProps, 'State') ?? 'default'
  const entry = override.itemStatePolicy[variantState]
  if (!entry || !entry.cell) return null

  const resolved = resolveCellFromSpec(entry.cell, recipe)
  if (!resolved) return null

  const appearance = parseAppearanceProp(variantProps)
  const skipFill = shouldSkipFillForAppearance(override, appearance)

  const carrierNames: readonly string[] = Array.isArray(override.qualityCenter)
    ? override.qualityCenter
    : [override.qualityCenter as string]

  const clears: RootClearSpec[] = []
  if (override.rootFillPolicy === 'transparent' || override.rootFillPolicy === 'none') {
    clears.push({ nodeId: variant.id })
  }

  const specs: EffectSpec[] = carrierNames.map((name) => ({
    ...effectSpec(variant.id, resolved),
    targetMode: 'descendants-all',
    carrierName: name,
    skipFill,
  }))
  return { clears, specs }
}

/**
 * Emits a stepper spec: descends into the carrier (e.g. "IndicatorRow"), iterates each direct
 * child indicator, applies cellCurrent at index === Progress, cellCompleted before, cellUpcoming
 * after. Variant Progress= prop yields a 1-based step number (converted to 0-based currentIndex).
 *
 * Returns null when override has no stepperIndicatorLogic or required cells.
 */
function emitStepperSpec(
  override: ComponentOverride | undefined,
  variant: { readonly id: string; readonly name: string },
  variantProps: Readonly<Record<string, string>>,
  recipe: Recipe,
): { readonly clears: readonly RootClearSpec[]; readonly stepperSpecs: readonly StepperSpec[] } | null {
  if (!override?.stepperIndicatorLogic) return null
  const cellByProg = override.stepCellByProgress
  if (!cellByProg?.current || !cellByProg?.completed || !cellByProg?.upcoming) return null

  const carrierName = override.carrierName ?? 'IndicatorRow'

  const currentResolved = resolveCellFromSpec(cellByProg.current, recipe)
  const completedResolved = resolveCellFromSpec(cellByProg.completed, recipe)
  const upcomingResolved = resolveCellFromSpec(cellByProg.upcoming, recipe)
  if (!currentResolved || !completedResolved || !upcomingResolved) return null

  const progressRaw = parseProgressProp(variantProps)
  const progressNum = progressRaw ? Number(progressRaw) : 1
  const currentIndex = Number.isFinite(progressNum) && progressNum >= 1 ? progressNum - 1 : 0

  const baseCurrent = effectSpec(variant.id, currentResolved)
  const baseCompleted = effectSpec(variant.id, completedResolved)
  const baseUpcoming = effectSpec(variant.id, upcomingResolved)

  // Drop nodeId from cell payloads -- stepper handler binds nodeId at runtime per indicator.
  const stripNode = (s: EffectSpec): Omit<EffectSpec, 'nodeId' | 'targetMode' | 'carrierName'> => {
    const { nodeId: _n, targetMode: _t, carrierName: _c, ...rest } = s
    return rest
  }

  const clears: RootClearSpec[] = []
  if (override.rootFillPolicy === 'transparent' || override.rootFillPolicy === 'none') {
    clears.push({ nodeId: variant.id })
  }

  const stepperSpecs: StepperSpec[] = [
    {
      parentNodeId: variant.id,
      carrierName,
      currentIndex,
      cellCurrent: stripNode(baseCurrent),
      cellCompleted: stripNode(baseCompleted),
      cellUpcoming: stripNode(baseUpcoming),
    },
  ]
  return { clears, stepperSpecs }
}

/**
 * Emits a checked-state carrier spec for Checkbox / Radio.
 *
 * Behavior:
 *   - Reads Checked= variant prop ('true' | 'false' | 'indeterminate'; defaults to 'false').
 *   - Selects the matching CellSpec from override.carrierCellByChecked.
 *   - Resolves the cell against recipe FAMILIES + states color map.
 *   - Clears root effects (rootRole=layout-container; root is a layout wrapper around the carrier).
 *   - Emits a single descendant spec targeting override.semanticCarrier (e.g. "Box" / "Circle").
 *   - Honors skipFillForAppearances on the carrier descendant.
 *
 * Returns null when override has no carrierCellByChecked + semanticCarrier pair.
 */
function emitCheckedCarrierSpecs(
  override: ComponentOverride | undefined,
  variant: { readonly id: string; readonly name: string },
  variantProps: Readonly<Record<string, string>>,
  recipe: Recipe,
): { readonly clears: readonly RootClearSpec[]; readonly specs: readonly EffectSpec[] } | null {
  if (!override?.carrierCellByChecked) return null
  const carrierName =
    typeof override.semanticCarrier === 'string' ? override.semanticCarrier : null
  if (!carrierName) return null

  const variantState = getVariantProp(variantProps, 'State') ?? 'default'
  if (recipe.unsupportedStates?.includes(variantState)) return null

  const checkedRaw = parseCheckedProp(variantProps) ?? 'false'
  const cellSpec = override.carrierCellByChecked[checkedRaw]
  if (!cellSpec) return null

  const resolved = resolveCellFromSpec(cellSpec, recipe)
  if (!resolved) return null

  const appearance = parseAppearanceProp(variantProps)
  const skipFill = shouldSkipFillForAppearance(override, appearance)

  const clears: RootClearSpec[] = []
  const shouldClearRoot =
    override.rootFillPolicy === 'transparent' ||
    override.rootFillPolicy === 'none' ||
    override.rootRole === 'layout-container'
  if (shouldClearRoot) clears.push({ nodeId: variant.id, clearFill: true })

  const specs: EffectSpec[] = [
    {
      ...effectSpec(variant.id, resolved),
      targetMode: 'descendant',
      carrierName,
      skipFill,
    },
  ]

  return { clears, specs }
}

/**
 * Emits surface-child specs for Popover / Menu / Card / Select.
 *
 * Behavior:
 *   - When override declares targetChild OR surfaceFillNodes, the root receives no glass effects
 *     (cleared). Instead, the standard recipe-resolved cell is applied to each named descendant.
 *   - targetChild produces a single descendant target; surfaceFillNodes produces one per entry.
 *   - skipNodes is recognized but not actively excluded -- the descendant-targeted apply script
 *     only touches the resolved carrier, so unrelated children (Media, Image) are left alone.
 *   - stateDominance is not yet honored; all targets receive the same cell.
 *
 * Returns null when override declares neither field (caller falls through).
 */
function emitSurfaceChildSpecs(
  override: ComponentOverride | undefined,
  variant: { readonly id: string; readonly name: string; readonly topChildren?: readonly string[] },
  variantProps: Readonly<Record<string, string>>,
  recipe: Recipe,
  componentKey: string,
): { readonly clears: readonly RootClearSpec[]; readonly specs: readonly EffectSpec[] } | null {
  if (!override) return null

  const rawCandidates: string[] = []
  if (override.targetChild) rawCandidates.push(override.targetChild)
  if (override.surfaceFillNodes) rawCandidates.push(...override.surfaceFillNodes)
  if (rawCandidates.length === 0) return null

  // Filter: if variant's top-level children include the target name (case-insensitive), keep it;
  // otherwise drop. When all targets drop, return null so caller falls through to default path
  // (handles per-variant cases like Menu Dropdown=Surface vs Inline=no Surface).
  let candidates = rawCandidates
  if (variant.topChildren && variant.topChildren.length > 0) {
    const present = new Set(variant.topChildren.map((n) => n.toLowerCase()))
    candidates = rawCandidates.filter((c) => present.has(c.toLowerCase()))
    if (candidates.length === 0) return null
  }

  // stateDominance filter: when State matches a stateDominance key, narrow targets to the dominant child.
  let targets = candidates
  if (override.stateDominance) {
    const variantState = getVariantProp(variantProps, 'State') ?? 'default'
    const dom = override.stateDominance[variantState]
    if (dom?.dominant) {
      const domLower = dom.dominant.toLowerCase()
      const filtered = candidates.filter((c) => c.toLowerCase() === domLower)
      if (filtered.length > 0) targets = filtered
    }
  }

  const cell = resolveCell({ recipe, componentKey, variantProps })
  if (!cell) return null

  const appearance = parseAppearanceProp(variantProps)
  const skipFill = override.skipFillAlways === true || shouldSkipFillForAppearance(override, appearance)

  const clears: RootClearSpec[] = [{ nodeId: variant.id, clearFill: true }]
  const specs: EffectSpec[] = targets.map((name) => applyPolishOverrides(
    {
      ...effectSpec(variant.id, cell),
      targetMode: 'descendant' as const,
      carrierName: name,
      skipFill,
    },
    override,
    variantProps,
  ))

  return { clears, specs }
}

/**
 * Emits dual-carrier specs for Switch / Range / progress_bar.
 *
 * Behavior:
 *   - Strips root effects (variant becomes a layout container) when rootFillPolicy='transparent'|'none'
 *     OR rootRole='layout-container'.
 *   - Resolves the recipe's track cell and the secondary cell (thumb OR indicator).
 *   - statePriority routing: 'thumb-first' / 'indicator-first' -> secondary carrier receives the
 *     variant's State; 'track-first' -> track receives it. Other carrier keeps its recipe-defined cell state.
 *     Default (no statePriority): both keep their recipe-defined states.
 *   - Each emitted spec targets the carrier descendant by name via the Figma-side findCarrierNode helper.
 *
 * Returns null when override has no dualCarrier (caller falls through to root apply).
 */
function emitDualCarrierSpecs(
  override: ComponentOverride | undefined,
  variant: { readonly id: string; readonly name: string },
  variantProps: Readonly<Record<string, string>>,
  recipe: Recipe,
): { readonly clears: readonly RootClearSpec[]; readonly specs: readonly EffectSpec[] } | null {
  const dc = override?.dualCarrier
  if (!dc) return null

  const variantState = (getVariantProp(variantProps, 'State') ?? 'default')
  if (recipe.unsupportedStates?.includes(variantState)) return null

  const priority = override?.statePriority
  const secondary = dc.thumb ?? dc.indicator

  const trackState = priority === 'track-first' ? variantState : dc.track.state
  const secondaryState =
    (priority === 'thumb-first' || priority === 'indicator-first') && secondary
      ? variantState
      : secondary?.state

  const trackResolved = resolveCellFromSpec({ ...dc.track, state: trackState }, recipe)
  const secondaryResolved =
    secondary && secondaryState
      ? resolveCellFromSpec({ ...secondary, state: secondaryState }, recipe)
      : null

  const clears: RootClearSpec[] = []
  const shouldClearRoot =
    override?.rootFillPolicy === 'transparent' ||
    override?.rootFillPolicy === 'none' ||
    override?.rootRole === 'layout-container'
  if (shouldClearRoot) clears.push({ nodeId: variant.id, clearFill: true })

  const specs: EffectSpec[] = []
  if (trackResolved) {
    specs.push({
      ...effectSpec(variant.id, trackResolved),
      targetMode: 'descendant',
      carrierName: dc.track.node,
    })
  }
  if (secondaryResolved && secondary) {
    specs.push({
      ...effectSpec(variant.id, secondaryResolved),
      targetMode: 'descendant',
      carrierName: secondary.node,
    })
  }

  return { clears, specs }
}


// ---------------------------------------------------------------------------
// Result type
// ---------------------------------------------------------------------------

export interface GlassComponentApplyResult {
  readonly applied: number
  readonly skipped: number
  readonly failures: readonly string[]
  readonly details: readonly string[]
}


// ---------------------------------------------------------------------------
// Figma script generator
// ---------------------------------------------------------------------------

function generateApplyScript(payload: {
  readonly clears: readonly RootClearSpec[]
  readonly specs: readonly EffectSpec[]
  readonly stepperSpecs?: readonly StepperSpec[]
  readonly contentRebinds?: readonly ContentRebindSpec[]
}): string {
  return `
    const payload = ${JSON.stringify(payload)};
    const clears = payload.clears || [];
    const specs = payload.specs || [];
    const stepperSpecs = payload.stepperSpecs || [];
    const contentRebinds = payload.contentRebinds || [];
    const allVars = await figma.variables.getLocalVariablesAsync();
    const byName = {};
    for (const v of allVars) byName[v.name] = v;

    const SHADOW_FIELDS_API = [
      { spec: 'color',    api: 'color'    },
      { spec: 'offset-x', api: 'offsetX'  },
      { spec: 'offset-y', api: 'offsetY'  },
      { spec: 'blur',     api: 'radius'   },
      { spec: 'spread',   api: 'spread'   },
    ];

    // Recursive case-insensitive descendant lookup by name. Direct children first, then descend.
    function findCarrierNode(parent, name) {
      if (!name || !parent || !('children' in parent)) return null;
      const lower = String(name).toLowerCase();
      for (let i = 0; i < parent.children.length; i++) {
        const child = parent.children[i];
        if (child && child.name && child.name.toLowerCase() === lower) return child;
      }
      for (let j = 0; j < parent.children.length; j++) {
        const child = parent.children[j];
        if (child && 'children' in child) {
          const found = findCarrierNode(child, name);
          if (found) return found;
        }
      }
      return null;
    }

    // Collects every descendant whose name matches (case-insensitive). Walks full tree.
    function findAllCarrierNodes(parent, name) {
      const out = [];
      if (!name || !parent || !('children' in parent)) return out;
      const lower = String(name).toLowerCase();
      const stack = [parent];
      while (stack.length) {
        const cur = stack.pop();
        if (!cur || !('children' in cur)) continue;
        for (let i = 0; i < cur.children.length; i++) {
          const child = cur.children[i];
          if (!child) continue;
          if (child.name && child.name.toLowerCase() === lower) out.push(child);
          if ('children' in child) stack.push(child);
        }
      }
      return out;
    }

    // Writes the 4-effect stack + fill (conditional on skipFill) to a single node.
    function applyEffectsToNode(node, spec, refNodeId) {
      if (!node) return;
      if (!('fills' in node) || !('effects' in node)) {
        failures.push(refNodeId + ': node does not support fills/effects'); return;
      }
      if (spec.skipFill !== true) {
        const cv = byName[spec.fillColorVarName];
        if (!cv) { failures.push(refNodeId + ': missing fill color var ' + spec.fillColorVarName); return; }
        node.fills = [{
          type: 'SOLID', visible: true, opacity: 1, blendMode: 'NORMAL',
          color: { r: 1, g: 1, b: 1 },
          boundVariables: { color: { type: 'VARIABLE_ALIAS', id: cv.id } },
        }];
      }
      const glassEffect = {
        type: 'GLASS', visible: true,
        radius: Number(spec.glass.frost),
        refraction: Math.min(1, Math.max(0, Number(spec.glass.refraction) / 100)),
        dispersion: Math.min(1, Math.max(0, Number(spec.glass.dispersion) / 100)),
        splay: Math.min(1, Math.max(0, Number(spec.glass.splay) / 100)),
        depth: Number(spec.glass.depth),
        lightIntensity: Math.min(1, Math.max(0, Number(spec.glass.intensity) / 100)),
        lightAngle: Number(spec.glass.lightAngle),
      };
      const textureEffect = {
        type: 'TEXTURE', visible: true,
        radius: Number(spec.texture.radius),
        noiseSize: Number(spec.texture.noise),
        noiseSizeVector: { x: Number(spec.texture.noise), y: Number(spec.texture.noise) },
        clipToShape: false,
      };
      function makeShadow(type, aliasBase) {
        let eff = {
          type, visible: true,
          color: { r: 0, g: 0, b: 0, a: 0.2 },
          offset: { x: 0, y: 0 },
          radius: 0, spread: 0, blendMode: 'NORMAL',
        };
        if (type === 'DROP_SHADOW') eff.showShadowBehindNode = false;
        for (const f of SHADOW_FIELDS_API) {
          const tv = byName[aliasBase + '/' + f.spec];
          if (!tv) { failures.push(refNodeId + ': missing alias ' + aliasBase + '/' + f.spec); continue; }
          eff = figma.variables.setBoundVariableForEffect(eff, f.api, tv);
        }
        return eff;
      }
      node.effects = [glassEffect, textureEffect, makeShadow('INNER_SHADOW', spec.innerShadowAliasBase), makeShadow('DROP_SHADOW', spec.dropShadowAliasBase)];
    }

    let applied = 0;
    const failures = [];

    // Pass 1: clear root effects (and optionally fills) on layout-container variants.
    for (const c of clears) {
      try {
        const n = figma.getNodeById(c.nodeId);
        if (n && 'effects' in n) n.effects = [];
        if (n && c.clearFill && 'fills' in n) n.fills = [];
      } catch (e) {
        failures.push(c.nodeId + ': clear-root failed: ' + (e.message || String(e)));
      }
    }

    // Pass 2: apply effect specs.
    for (const s of specs) {
      try {
        if (s.targetMode === 'descendants-all') {
          const parent = figma.getNodeById(s.nodeId);
          if (!parent) { failures.push(s.nodeId + ': parent not found for descendants-all ' + s.carrierName); continue; }
          const matches = findAllCarrierNodes(parent, s.carrierName);
          if (matches.length === 0) { failures.push(s.nodeId + ': no descendants named "' + s.carrierName + '"'); continue; }
          for (let mi = 0; mi < matches.length; mi++) {
            applyEffectsToNode(matches[mi], s, s.nodeId);
          }
          applied += matches.length;
          continue;
        }
        let node;
        if (s.targetMode === 'descendant') {
          const parent = figma.getNodeById(s.nodeId);
          if (!parent) { failures.push(s.nodeId + ': parent not found for carrier ' + s.carrierName); continue; }
          node = findCarrierNode(parent, s.carrierName);
          if (!node) { failures.push(s.nodeId + ': carrier "' + s.carrierName + '" not found in descendants'); continue; }
        } else {
          node = figma.getNodeById(s.nodeId);
          if (!node) { failures.push(s.nodeId + ': node not found'); continue; }
        }
        applyEffectsToNode(node, s, s.nodeId);
        applied++;
      } catch (e) {
        failures.push(s.nodeId + ': ' + (e.message || String(e)));
      }
    }

    // Pass 4: content channel rebind. For each variant opted in via rebindContentChannels, walk
    // descendants and bind TEXT fills + VECTOR/BOOLEAN_OPERATION fills+strokes to appearance-specific
    // tokens ({component}/{appearance}/[state/]text|icon). Runs BEFORE stepper to keep order
    // deterministic relative to root effects.
    function pickToken(candidates) {
      for (let i = 0; i < candidates.length; i++) {
        const v = byName[candidates[i]];
        if (v) return v;
      }
      return null;
    }
    function rebindPaints(paints, tokenVar) {
      if (!Array.isArray(paints) || !tokenVar) return paints;
      const out = [];
      for (let i = 0; i < paints.length; i++) {
        const p = paints[i];
        if (!p || p.type !== 'SOLID') { out.push(p); continue; }
        const newP = JSON.parse(JSON.stringify(p));
        newP.boundVariables = newP.boundVariables || {};
        newP.boundVariables.color = { type: 'VARIABLE_ALIAS', id: tokenVar.id };
        out.push(newP);
      }
      return out;
    }
    function walkRebind(node, textVar, iconVar) {
      if (!node) return;
      if (node.type === 'TEXT' && textVar && 'fills' in node) {
        try { node.fills = rebindPaints(node.fills, textVar); } catch (e) {}
      } else if ((node.type === 'VECTOR' || node.type === 'BOOLEAN_OPERATION') && iconVar) {
        try { if ('fills' in node) node.fills = rebindPaints(node.fills, iconVar); } catch (e) {}
        try { if ('strokes' in node) node.strokes = rebindPaints(node.strokes, iconVar); } catch (e) {}
      }
      if ('children' in node) {
        for (let i = 0; i < node.children.length; i++) walkRebind(node.children[i], textVar, iconVar);
      }
    }
    for (const cr of contentRebinds) {
      try {
        const parent = figma.getNodeById(cr.parentNodeId);
        if (!parent) { failures.push(cr.parentNodeId + ': rebind parent not found'); continue; }
        const textVar = pickToken(cr.textTokenCandidates);
        const iconVar = pickToken(cr.iconTokenCandidates);
        if (!textVar && !iconVar) continue;
        walkRebind(parent, textVar, iconVar);
      } catch (e) {
        failures.push(cr.parentNodeId + ': rebind failed: ' + (e.message || String(e)));
      }
    }

    // Pass 3: stepper specs. carrierName is a per-indicator wrapper node name (e.g. "IndicatorRow");
    // findAllCarrierNodes returns one node per step in document order.
    for (const ss of stepperSpecs) {
      try {
        const parent = figma.getNodeById(ss.parentNodeId);
        if (!parent) { failures.push(ss.parentNodeId + ': stepper parent not found'); continue; }
        const indicators = findAllCarrierNodes(parent, ss.carrierName);
        if (indicators.length === 0) { failures.push(ss.parentNodeId + ': stepper carrier "' + ss.carrierName + '" missing'); continue; }
        for (let i = 0; i < indicators.length; i++) {
          const ind = indicators[i];
          const cellPayload = i < ss.currentIndex ? ss.cellCompleted : (i === ss.currentIndex ? ss.cellCurrent : ss.cellUpcoming);
          applyEffectsToNode(ind, cellPayload, ss.parentNodeId);
        }
        applied += indicators.length;
      } catch (e) {
        failures.push(ss.parentNodeId + ': stepper failed: ' + (e.message || String(e)));
      }
    }

    return { applied, failures: failures };
  `
}


// ---------------------------------------------------------------------------
// Discovery + apply
// ---------------------------------------------------------------------------

function generateDiscoveryScript(): string {
  return `
    function topChildNames(v) {
      const out = [];
      if (v && 'children' in v) for (let i = 0; i < v.children.length; i++) {
        const c = v.children[i];
        if (c && c.name) out.push(c.name);
      }
      return out;
    }
    const sets = figma.root.findAllWithCriteria({ types: ['COMPONENT_SET'] });
    const out = [];
    for (const cs of sets) {
      const variants = cs.children.filter(c => c.type === 'COMPONENT');
      out.push({
        id: cs.id,
        name: cs.name,
        variants: variants.map(v => ({ id: v.id, name: v.name, topChildren: topChildNames(v) })),
      });
    }
    // Standalone COMPONENT nodes (Card, Appbar, etc.) -- treat the component itself as a single
    // variant whose name is the component name. Exclude:
    //  - variant children of COMPONENT_SETs (already discovered above);
    //  - components on pages whose name contains "icon" (Lucide library leaks ~2000 icon names
    //    like "menu", "card", "alert" otherwise matching recipe appliesTo and producing false fails).
    const allComps = figma.root.findAllWithCriteria({ types: ['COMPONENT'] });
    for (const c of allComps) {
      if (c.parent && c.parent.type === 'COMPONENT_SET') continue;
      let pageName = '';
      let cur = c.parent;
      while (cur) {
        if (cur.type === 'PAGE') { pageName = cur.name.toLowerCase(); break; }
        cur = cur.parent;
      }
      if (pageName.indexOf('icon') !== -1) continue;
      out.push({
        id: c.id,
        name: c.name,
        variants: [{ id: c.id, name: c.name }],
      });
    }
    return out;
  `
}

interface DiscoveredSet {
  readonly id: string
  readonly name: string
  readonly variants: ReadonlyArray<{
    readonly id: string
    readonly name: string
    readonly topChildren?: readonly string[]
  }>
}


// ---------------------------------------------------------------------------
// Main entry
// ---------------------------------------------------------------------------

export async function applyGlassmorphismToComponents(
  callUseFigma: CallUseFigma,
  onProgress?: (message: string) => void,
  allowedKeys?: ReadonlySet<string>,
): Promise<GlassComponentApplyResult> {
  const report = (msg: string) => onProgress?.(msg)

  report('Discovering component sets...')
  const discovered = (await callUseFigma(generateDiscoveryScript(), 'Discover component sets')) as DiscoveredSet[]

  let totalSkipped = 0
  const failures: string[] = []
  const details: string[] = []

  const scopeActive = allowedKeys !== undefined && allowedKeys.size > 0

  const allSpecs: EffectSpec[] = []
  const allClears: RootClearSpec[] = []
  const allStepperSpecs: StepperSpec[] = []
  const allContentRebinds: ContentRebindSpec[] = []

  for (const cs of discovered) {
    const key = pascalToSnake(cs.name)
    if (scopeActive && !allowedKeys.has(key)) {
      totalSkipped += cs.variants.length
      details.push(`${key}: skipped (outside selected scope)`)
      continue
    }
    const recipe = findRecipe(key)

    if (!recipe) { totalSkipped += cs.variants.length; continue }
    const override = recipe.componentOverrides?.[key]
    if (recipe.skip && !override) { totalSkipped += cs.variants.length; continue }

    let setApplied = 0
    let setSkipped = 0
    for (const variant of cs.variants) {
      const variantProps = parseVariantProps(variant.name)

      // Explicit skip (avatar_group / link / breadcrumb / spinner): no clear, no specs.
      if (override?.action === 'skip') { setSkipped++; continue }

      // Per-component appearance skip (e.g. icon_button Appearance=subtle): no treatment at all.
      if (override?.skipTreatmentForAppearances) {
        const ap = parseAppearanceProp(variantProps)
        if (ap && override.skipTreatmentForAppearances.some((a) => a.toLowerCase() === ap)) {
          setSkipped++
          continue
        }
      }

      // Content channel rebind (unconditional, runs alongside whichever effect path fires).
      // Mirrors neumorphism rebindContentChannels: TEXT + VECTOR descendants get appearance tokens.
      const rebindSpec = makeContentRebindSpec(override, variant, variantProps, key)
      if (rebindSpec) allContentRebinds.push(rebindSpec)

      // dualCarrier path (Switch / Range / progress_bar): clear root, apply to Track + Thumb/Indicator.
      const dualOutput = emitDualCarrierSpecs(override, variant, variantProps, recipe)
      if (dualOutput) {
        if (dualOutput.specs.length === 0) {
          setSkipped++
          continue
        }
        allClears.push(...dualOutput.clears)
        allSpecs.push(...dualOutput.specs)
        setApplied++
        continue
      }

      // Tab-item logic path (Tabs / Pagination): descendants-all on ActiveTab + InactiveTab.
      const tabOutput = emitTabItemSpecs(override, variant, variantProps, recipe)
      if (tabOutput) {
        allClears.push(...tabOutput.clears)
        allSpecs.push(...tabOutput.specs)
        setApplied++
        continue
      }

      // Stepper indicator logic path: per-indicator cell selection by Progress= prop.
      const stepperOutput = emitStepperSpec(override, variant, variantProps, recipe)
      if (stepperOutput) {
        allClears.push(...stepperOutput.clears)
        allStepperSpecs.push(...stepperOutput.stepperSpecs)
        setApplied++
        continue
      }

      // Item-state-policy path (Sidebar / Tabs / Pagination / Menu): descendants-all on qualityCenter
      // named children. Root cleared when override has rootFillPolicy transparent/none.
      // Fall-through: when no rootFillPolicy is set (Sidebar), default path also runs so the root
      // chrome gets glass too. When rootFillPolicy is set (Tabs/Pagination/Menu), root cleared and
      // the variant is treated as fully handled (continue).
      const itemStateOutput = emitItemStatePolicySpecs(override, variant, variantProps, recipe)
      if (itemStateOutput) {
        allClears.push(...itemStateOutput.clears)
        allSpecs.push(...itemStateOutput.specs)
        if (override?.rootFillPolicy === 'transparent' || override?.rootFillPolicy === 'none') {
          setApplied++
          continue
        }
        // Otherwise fall through to default path (Sidebar pattern).
      }

      // Checked-state carrier path (Checkbox / Radio): root layout, semanticCarrier cell selected by Checked= prop.
      const checkedOutput = emitCheckedCarrierSpecs(override, variant, variantProps, recipe)
      if (checkedOutput) {
        if (checkedOutput.specs.length === 0) {
          setSkipped++
          continue
        }
        allClears.push(...checkedOutput.clears)
        allSpecs.push(...checkedOutput.specs)
        setApplied++
        continue
      }

      // Surface-child path (Popover / Menu / Card / Select via targetChild or surfaceFillNodes).
      const surfaceOutput = emitSurfaceChildSpecs(override, variant, variantProps, recipe, key)
      if (surfaceOutput) {
        if (surfaceOutput.specs.length === 0) {
          setSkipped++
          continue
        }
        allClears.push(...surfaceOutput.clears)
        allSpecs.push(...surfaceOutput.specs)
        setApplied++
        continue
      }

      // Legacy rootEffect:false (pre-v3.1 carriers) -- now superseded by dualCarrier; skip the variant.
      if (override?.rootEffect === false) { setSkipped++; continue }

      // Default path: apply 4-effect stack to variant root.
      const baseCell = resolveCell({ recipe, componentKey: key, variantProps })
      if (!baseCell) { setSkipped++; continue }

      // Context override (appbar scrollTop/scrollOverlap, dialog elevatedSeparation, persistent scrolled).
      const { cell: ctxCell, shadowAliasOverride } = applyContextOverride(baseCell, override, recipe, variantProps)

      const appearance = parseAppearanceProp(variantProps)
      const skipFill = shouldSkipFillForAppearance(override, appearance)

      let baseSpec: EffectSpec = { ...effectSpec(variant.id, ctxCell), skipFill }
      if (shadowAliasOverride) {
        if (shadowAliasOverride.inner) baseSpec = { ...baseSpec, innerShadowAliasBase: shadowAliasOverride.inner }
        if (shadowAliasOverride.drop)  baseSpec = { ...baseSpec, dropShadowAliasBase: shadowAliasOverride.drop }
      }
      allSpecs.push(applyPolishOverrides(baseSpec, override, variantProps))
      setApplied++
    }

    details.push(`${cs.name} [${recipe.surfaceRole}]: ${setApplied} applied, ${setSkipped} skipped`)
    totalSkipped += setSkipped
  }

  if (allSpecs.length === 0 && allClears.length === 0 && allStepperSpecs.length === 0 && allContentRebinds.length === 0) {
    return { applied: 0, skipped: totalSkipped, failures: [], details }
  }

  report(`Applying glass to ${allSpecs.length} target(s) (${allClears.length} root clear(s), ${allStepperSpecs.length} stepper(s), ${allContentRebinds.length} rebind(s))...`)
  const result = (await callUseFigma(
    generateApplyScript({ clears: allClears, specs: allSpecs, stepperSpecs: allStepperSpecs, contentRebinds: allContentRebinds }),
    'Apply glass effects',
  )) as {
    applied: number
    failures: string[]
  }
  failures.push(...result.failures)

  // Surface each failure as a progress line so the UI status panel exposes ALL fails (UI typically
  // only displays the first failure string in the toast). Grouped summary helps spot patterns.
  if (result.failures.length > 0) {
    report(`Apply finished: ${result.applied} applied, ${result.failures.length} failed`)
    const carrierMisses: Record<string, number> = {}
    for (const f of result.failures) {
      const match = /no descendants? named "([^"]+)"/.exec(f) ?? /carrier "([^"]+)" not found/.exec(f)
      if (match) {
        carrierMisses[match[1]] = (carrierMisses[match[1]] ?? 0) + 1
      }
    }
    for (const name of Object.keys(carrierMisses)) {
      report(`MISS carrier "${name}" x${carrierMisses[name]}`)
    }
    for (const f of result.failures) report(`FAIL: ${f}`)
  }

  return {
    applied: result.applied,
    skipped: totalSkipped,
    failures,
    details,
  }
}
