/**
 * @file Custom Component wizard branch state types -- walker pipeline only
 * @module types/custom-component
 * @category type
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 5 cleanup -- dropped LLM-pipeline state slices (buildStatus / adaptStatus /
 *              textStyles / shadowPresets / shadowPresetOverrides / shadowLayerOverrides /
 *              localShadowVarNames / availableElevations / selectedElevationId). Walker pipeline
 *              consumes systemTokens + tokenOverrides only.
 */

import type { SystemTokenEntry, TextStyleEntry } from '../engine/CustomComponent'
import type { DiscoveredElevationTokens } from '../engine/CustomComponent/phase3-content/discover-elevation-tokens'

export type { SystemTokenEntry, TextStyleEntry, DiscoveredElevationTokens }

/**
 * User override on top of the algorithmic DS snap. Single flat map shared by colour, numeric
 * (spacing / sizing / shape / border), and typography (family / size / weight) snaps. Keys are
 * prefix-namespaced so the three pipelines coexist:
 *   - `hex:#rrggbb`     -- apply a token to every usage of this colour
 *   - `value:<cat>:<n>` -- apply a token to every usage of this numeric value in a category
 *   - `tprop:<kind>:<v>`-- apply a token to every typography usage of this value (kind = family / size / weight)
 *   - `usage:<id>`      -- apply a token to one specific selector+property+matchIndex
 * Values: a token name string forces that token; `'skip'` excludes the matching scope from the
 * adapted preview.
 */
export type TokenOverrideValue = string | 'skip'
export type TokenOverrides = Readonly<Record<string, TokenOverrideValue>>

// Back-compat alias -- older callsites that imported the colour-specific names still compile.
export type ColorOverrideValue = TokenOverrideValue
export type ColorOverrides = TokenOverrides

export interface CustomComponentState {
  readonly html: string
  readonly css: string

  /** Manifest-loaded design tokens; surfaced to the user for reference. */
  readonly systemTokens: readonly SystemTokenEntry[]
  readonly systemTokensLoading: boolean
  readonly systemTokensError: string | null
  readonly textStyles: readonly TextStyleEntry[]

  /** Per-key manual overrides for the Builder phase DS snap (colours / numeric / typography). */
  readonly tokenOverrides: TokenOverrides

  /**
   * Text-style assignments per text-snap key. Two key forms:
   *   - `sig:<signatureKey>`        -- bulk: every TEXT node matching this font signature
   *   - `tusage:<usageKey>`         -- per-usage: one specific selector inside a signature
   * Value is the Figma text style id (e.g. `S:xxxxx,`). Per-usage overrides take precedence
   * over bulk when both are present for the same TEXT node.
   */
  readonly textStyleOverrides: Readonly<Record<string, string>>

  /**
   * Treatment-aware elevation token tree discovered from the connected Figma file. `null`
   * before discovery runs; after, the Elevation tab picker reads `treatment` + `presets`
   * to drive its options. Step 5 wires the user's choice; Step 6 exposes per-sub-property
   * overrides backed by `allVariables`.
   */
  readonly elevationTokens: DiscoveredElevationTokens | null

  /**
   * Per-snap elevation preset assignments. Two key forms (mirroring textStyleOverrides):
   *   - `sig:<signatureKey>`   -- bulk: every shadow node matching this box-shadow signature
   *   - `eusage:<usageKey>`    -- per-usage: one specific selector inside a signature
   * Value is the `presetKey` (e.g. `neumorphism/i0/raised/depth-1`) from elevationTokens.
   * Per-usage overrides take precedence over bulk for the same node.
   */
  readonly elevationOverrides: Readonly<Record<string, string>>

  /**
   * Per-sub-property overrides for individual layer/property slots inside a shadow signature.
   * Key shape: `<scope>:<sigOrUsageKey>:layer-<N>:<prop>` where:
   *   - `<scope>` = `sig` (bulk) or `eusage` (per-usage)
   *   - `<prop>` ∈ {offset-x, offset-y, blur, spread, color}
   * Value is a Figma variable id (any DS variable matching the slot's resolvedType).
   * This override beats the preset's variable for that specific slot, letting the user fine-
   * tune individual sub-tokens without changing the bulk preset choice.
   */
  readonly elevationPropertyOverrides: Readonly<Record<string, string>>
}

export const INITIAL_CUSTOM_COMPONENT_STATE: CustomComponentState = {
  html: '',
  css: '',
  systemTokens: [],
  systemTokensLoading: false,
  systemTokensError: null,
  textStyles: [],
  tokenOverrides: {},
  textStyleOverrides: {},
  elevationTokens: null,
  elevationOverrides: {},
  elevationPropertyOverrides: {},
}
