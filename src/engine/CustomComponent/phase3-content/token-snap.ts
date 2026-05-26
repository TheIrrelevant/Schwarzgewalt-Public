/**
 * @file Token snap — find every color literal in a CSS string and map it to the closest DS color
 *       token via ΔE76. Each match is tracked WITH its CSS context (selector + property + match
 *       index in the declaration value) so the user can override the snap PER USAGE — e.g. map
 *       background #fff to neutral/0 while keeping border #fff as a different token.
 * @module engine/custom-component/phase3-content/token-snap
 * @category engine
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change exclude shadow-bearing properties (`box-shadow`, `text-shadow`, `filter`) from the
 *              colour extraction. Shadow colours belong to the Elevation tab and were polluting
 *              the Colors panel with one entry per layer per selector.
 */

import postcss from 'postcss'
import { findNearestColor, normalizeColor } from '../shared/color-distance'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'

export type ColorOverrideValue = string | 'skip'
export type ColorOverridesInput = Readonly<Record<string, ColorOverrideValue>>

/**
 * Resolved decision for a single (selector, property, match-index) triple — the smallest unit the
 * user can override.
 */
export interface ColorUsage {
  /** Stable identifier — `${selector}|${property}|${matchIndexInValue}`. Use as override key. */
  readonly id: string
  readonly selector: string
  readonly property: string
  /** 0-based index of this match within the declaration value (handles e.g. multi-stop shadows). */
  readonly matchIndex: number
  /** Final token name applied to this usage (algorithm pick / hex override / usage override). */
  readonly tokenName: string | null
  readonly tokenHex: string | null
  readonly distance: number
  readonly accepted: boolean
  /** True when a usage-level override took effect for this specific spot. */
  readonly manualPerUsage: boolean
  /** True when only the hex-level override applies (no per-usage override). */
  readonly manualPerHex: boolean
}

export interface ColorSnap {
  /** Canonical raw value form, lower-case. */
  readonly raw: string
  /** Canonical hex (`#rrggbb`, lowercase). null when the raw could not be parsed. */
  readonly rawHex: string | null
  /** Hex-level decision — applies to any usage that does not have its own override. */
  readonly hexLevelTokenName: string | null
  readonly hexLevelTokenHex: string | null
  readonly hexLevelDistance: number
  readonly hexLevelAccepted: boolean
  /** True if a hex-level override is in force. */
  readonly hexLevelManual: boolean
  /** Algorithm's original pick — kept so the UI can offer reset. */
  readonly algorithmTokenName: string | null
  readonly algorithmDistance: number
  /** All places this color literal appears in the source CSS, with full context. */
  readonly usages: readonly ColorUsage[]
  /** Total occurrence count (== usages.length, surfaced for convenience). */
  readonly occurrences: number
}

export interface SnapResult {
  readonly snaps: readonly ColorSnap[]
  /** CSS rewritten with every accepted snap (algorithm + overrides) applied. */
  readonly adaptedCss: string
}

const DEFAULT_TOLERANCE = 10

// Match every color literal in a declaration value. Patterns: hex 3/4/6/8 digits, rgb/rgba,
// hsl/hsla, common named colors. Bad matches (e.g. spurious named-color substrings) fall out at
// the normalisation step.
const COLOR_RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]+\)|hsla?\([^)]+\)|\b(?:black|white|red|green|blue|yellow|cyan|magenta|silver|gray|grey|maroon|olive|purple|teal|navy|orange|pink|brown|transparent)\b/gi

// CSS properties whose colour stops should NOT be reported as fill/stroke/text snaps. These are
// shadow-bearing declarations whose colour parts belong to the Elevation tab (handled via the
// neumorphism / system elevation preset pipeline) rather than the Colors snap.
const SHADOW_PROPS = new Set(['box-shadow', 'text-shadow', 'filter', '-webkit-box-shadow', '-webkit-filter'])

interface RawUsage {
  readonly selector: string
  readonly property: string
  readonly raw: string
  readonly rawHex: string
  readonly matchIndex: number
}

function extractUsages(css: string): { usages: RawUsage[]; root: postcss.Root | null } {
  const trimmed = css.trim()
  if (trimmed.length === 0) return { usages: [], root: null }
  let root: postcss.Root
  try {
    root = postcss.parse(trimmed)
  } catch {
    return { usages: [], root: null }
  }
  const usages: RawUsage[] = []
  root.walkRules((rule) => {
    rule.walkDecls((decl) => {
      // Shadow-bearing declarations route through the Elevation pipeline, not the Colors snap.
      if (SHADOW_PROPS.has(decl.prop)) return
      let matchIndex = 0
      let m: RegExpExecArray | null
      COLOR_RE.lastIndex = 0
      while ((m = COLOR_RE.exec(decl.value)) !== null) {
        const hex = normalizeColor(m[0])
        if (hex === null) {
          matchIndex++
          continue
        }
        usages.push({
          selector: rule.selector,
          property: decl.prop,
          raw: m[0].toLowerCase(),
          rawHex: hex,
          matchIndex,
        })
        matchIndex++
      }
    })
  })
  return { usages, root }
}

function usageIdOf(u: { selector: string; property: string; matchIndex: number }): string {
  return `${u.selector}|${u.property}|${u.matchIndex}`
}

export interface SnapOptions {
  readonly tolerance?: number
  /**
   * Per-key user overrides. Key format:
   *   - `hex:#rrggbb` → applies to every usage of that color unless a usage-level override exists.
   *   - `usage:<id>` → applies to that one specific usage; takes precedence over the hex-level.
   * A bare `#rrggbb` (no prefix) is treated as `hex:#rrggbb` for backward compatibility.
   * Values:
   *   - A token name (e.g. `color/neutral/200`) — force this token.
   *   - `'skip'` — exclude from adaptedCss for the scope of the key.
   */
  readonly overrides?: ColorOverridesInput
}

function resolveOverride(
  overrides: ColorOverridesInput,
  rawHex: string,
  usageId: string,
): { source: 'usage' | 'hex'; value: ColorOverrideValue } | null {
  const usageKey = `usage:${usageId}`
  if (overrides[usageKey] !== undefined) return { source: 'usage', value: overrides[usageKey] }
  const hexKey = `hex:${rawHex}`
  if (overrides[hexKey] !== undefined) return { source: 'hex', value: overrides[hexKey] }
  if (overrides[rawHex] !== undefined) return { source: 'hex', value: overrides[rawHex] }
  return null
}

export function snapColorsInCss(
  css: string,
  tokens: readonly SystemTokenManifestEntry[],
  opts: SnapOptions = {},
): SnapResult {
  const tolerance = opts.tolerance ?? DEFAULT_TOLERANCE
  const overrides = opts.overrides ?? {}
  const colorTokens = tokens.filter((t): t is SystemTokenManifestEntry & { value: string } =>
    t.type === 'color' && typeof t.value === 'string',
  )
  const candidateHexes = colorTokens.map((t) => t.value)
  const tokenByName = new Map(colorTokens.map((t) => [t.name, t] as const))

  const { usages: rawUsages, root } = extractUsages(css)
  if (rawUsages.length === 0) return { snaps: [], adaptedCss: css }

  // Group usages by canonical hex, preserving discovery order.
  const groups = new Map<string, { raw: string; rawHex: string; usages: RawUsage[] }>()
  for (const u of rawUsages) {
    const existing = groups.get(u.rawHex)
    if (existing === undefined) {
      groups.set(u.rawHex, { raw: u.raw, rawHex: u.rawHex, usages: [u] })
    } else {
      existing.usages.push(u)
    }
  }

  // Per-usage accept map → tokenHex. Used during the AST rewrite.
  const acceptByUsageId = new Map<string, string>()

  const snaps: ColorSnap[] = []
  for (const [hex, group] of groups) {
    // Algorithm pick once per hex.
    let algoTokenName: string | null = null
    let algoTokenHex: string | null = null
    let algoDistance = Infinity
    if (candidateHexes.length > 0) {
      const nearest = findNearestColor(hex, candidateHexes)
      if (nearest !== null) {
        const t = colorTokens[nearest.index]
        algoTokenName = t.name
        algoTokenHex = t.value
        algoDistance = nearest.distance
      }
    }

    // Hex-level decision (override or algorithm).
    const hexOverride = overrides[`hex:${hex}`] ?? overrides[hex]
    let hexLevelTokenName: string | null = algoTokenName
    let hexLevelTokenHex: string | null = algoTokenHex
    let hexLevelDistance = algoDistance
    let hexLevelAccepted = algoDistance <= tolerance && algoTokenHex !== null
    let hexLevelManual = false
    if (hexOverride === 'skip') {
      hexLevelAccepted = false
      hexLevelManual = true
    } else if (typeof hexOverride === 'string') {
      const forced = tokenByName.get(hexOverride)
      if (forced !== undefined) {
        const nearestForced = findNearestColor(hex, [forced.value])
        hexLevelTokenName = forced.name
        hexLevelTokenHex = forced.value
        hexLevelDistance = nearestForced?.distance ?? Infinity
        hexLevelAccepted = true
        hexLevelManual = true
      }
    }

    // Per-usage resolution.
    const usages: ColorUsage[] = []
    for (const u of group.usages) {
      const id = usageIdOf(u)
      const resolved = resolveOverride(overrides, hex, id)

      // Default: inherit from hex level.
      let tokenName: string | null = hexLevelTokenName
      let tokenHex: string | null = hexLevelTokenHex
      let distance = hexLevelDistance
      let accepted = hexLevelAccepted
      let manualPerUsage = false
      let manualPerHex = hexLevelManual

      if (resolved !== null && resolved.source === 'usage') {
        manualPerUsage = true
        manualPerHex = false // usage takes precedence; hex doesn't apply here
        if (resolved.value === 'skip') {
          accepted = false
          // Keep tokenName/Hex/distance showing the algo pick so the UI can display what was rejected.
          tokenName = algoTokenName
          tokenHex = algoTokenHex
          distance = algoDistance
        } else {
          const forced = tokenByName.get(resolved.value)
          if (forced !== undefined) {
            const nearestForced = findNearestColor(hex, [forced.value])
            tokenName = forced.name
            tokenHex = forced.value
            distance = nearestForced?.distance ?? Infinity
            accepted = true
          } else {
            // Unknown token → fall back to algorithm.
            tokenName = algoTokenName
            tokenHex = algoTokenHex
            distance = algoDistance
            accepted = algoDistance <= tolerance && algoTokenHex !== null
            manualPerUsage = false
          }
        }
      }

      if (accepted && tokenHex !== null) acceptByUsageId.set(id, tokenHex)

      usages.push({
        id,
        selector: u.selector,
        property: u.property,
        matchIndex: u.matchIndex,
        tokenName,
        tokenHex,
        distance,
        accepted,
        manualPerUsage,
        manualPerHex,
      })
    }

    snaps.push({
      raw: group.raw,
      rawHex: hex,
      hexLevelTokenName,
      hexLevelTokenHex,
      hexLevelDistance,
      hexLevelAccepted,
      hexLevelManual,
      algorithmTokenName: algoTokenName,
      algorithmDistance: algoDistance,
      usages,
      occurrences: usages.length,
    })
  }

  // Sort by occurrence count desc so the most-used colors come first.
  snaps.sort((a, b) => b.occurrences - a.occurrences)

  // Rewrite the CSS via the postcss AST so each usage is replaced position-aware.
  let adaptedCss = css
  if (root !== null && acceptByUsageId.size > 0) {
    root.walkRules((rule) => {
      rule.walkDecls((decl) => {
        let matchIndex = 0
        decl.value = decl.value.replace(COLOR_RE, (lit) => {
          const hex = normalizeColor(lit)
          if (hex === null) {
            matchIndex++
            return lit
          }
          const id = `${rule.selector}|${decl.prop}|${matchIndex}`
          matchIndex++
          const replacement = acceptByUsageId.get(id)
          return replacement ?? lit
        })
      })
    })
    adaptedCss = root.toString()
  }

  return { snaps, adaptedCss }
}
