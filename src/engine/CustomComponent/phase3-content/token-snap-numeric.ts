/**
 * @file Numeric token snap — walks CSS declarations and maps px/rem/em values to the nearest DS
 *       token across four categories (spacing, sizing, shape, border). Same per-usage override
 *       hierarchy as colour snap (usage > hex-equivalent value > algorithm) and same postcss AST
 *       rewrite to keep adaptedCss position-aware.
 * @module engine/custom-component/phase3-content/token-snap-numeric
 * @category engine
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 2.2 — numeric snap pipeline (spacing/sizing/shape/border)
 */

import postcss from 'postcss'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'

export type NumericCategory = 'spacing' | 'sizing' | 'shape' | 'border'

export type NumericOverrideValue = string | 'skip'
export type NumericOverridesInput = Readonly<Record<string, NumericOverrideValue>>

export interface NumericUsage {
  readonly id: string
  readonly selector: string
  readonly property: string
  readonly matchIndex: number
  readonly category: NumericCategory
  readonly tokenName: string | null
  readonly tokenValue: number | null
  readonly distance: number
  readonly accepted: boolean
  readonly manualPerUsage: boolean
  readonly manualPerValue: boolean
}

export interface NumericSnap {
  /** Raw value as it appeared in the CSS (e.g. `"16px"`, `"1rem"`). */
  readonly raw: string
  /** Resolved pixel value. */
  readonly px: number
  readonly category: NumericCategory
  readonly valueLevelTokenName: string | null
  readonly valueLevelTokenValue: number | null
  readonly valueLevelDistance: number
  readonly valueLevelAccepted: boolean
  readonly valueLevelManual: boolean
  readonly algorithmTokenName: string | null
  readonly algorithmDistance: number
  readonly usages: readonly NumericUsage[]
  readonly occurrences: number
}

export interface NumericSnapResult {
  readonly snaps: readonly NumericSnap[]
  readonly adaptedCss: string
}

// Per-category default tolerance in px — generous enough to handle 1-2 px rounding without
// snapping wildly different values together.
const TOLERANCE_PX: Record<NumericCategory, number> = {
  spacing: 4,
  sizing: 6,
  shape: 2,
  border: 0.5,
}

// CSS property → numeric category routing. Anything not in this map is left untouched.
const PROPERTY_CATEGORY: Record<string, NumericCategory> = {
  // spacing — gap / padding / margin
  'padding': 'spacing',
  'padding-top': 'spacing',
  'padding-right': 'spacing',
  'padding-bottom': 'spacing',
  'padding-left': 'spacing',
  'padding-inline': 'spacing',
  'padding-block': 'spacing',
  'padding-inline-start': 'spacing',
  'padding-inline-end': 'spacing',
  'padding-block-start': 'spacing',
  'padding-block-end': 'spacing',
  'margin': 'spacing',
  'margin-top': 'spacing',
  'margin-right': 'spacing',
  'margin-bottom': 'spacing',
  'margin-left': 'spacing',
  'gap': 'spacing',
  'row-gap': 'spacing',
  'column-gap': 'spacing',
  // sizing — width / height
  'width': 'sizing',
  'height': 'sizing',
  'min-width': 'sizing',
  'min-height': 'sizing',
  'max-width': 'sizing',
  'max-height': 'sizing',
  // shape — radius
  'border-radius': 'shape',
  'border-top-left-radius': 'shape',
  'border-top-right-radius': 'shape',
  'border-bottom-left-radius': 'shape',
  'border-bottom-right-radius': 'shape',
  // border width
  'border-width': 'border',
  'border-top-width': 'border',
  'border-right-width': 'border',
  'border-bottom-width': 'border',
  'border-left-width': 'border',
}

// Regex finds any numeric value followed by px / rem / em or unitless `0`. We deliberately skip
// `%`, `vh`/`vw`, `ch`, `ex`, `auto` and the `border` shorthand's color/style tokens.
const NUMBER_RE = /(-?\d*\.?\d+)(px|rem|em)?\b/g

function unitToPx(value: number, unit: string | undefined): number | null {
  if (unit === undefined) {
    // Unitless — only `0` is meaningful as a length; otherwise ignore.
    return value === 0 ? 0 : null
  }
  if (unit === 'px') return value
  if (unit === 'rem') return value * 16 // assume 16 px root
  if (unit === 'em') return value * 16 // approximation — local cascade ignored
  return null
}

interface RawUsage {
  readonly selector: string
  readonly property: string
  readonly category: NumericCategory
  readonly raw: string
  readonly px: number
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
  const out: RawUsage[] = []
  root.walkRules((rule) => {
    rule.walkDecls((decl) => {
      const category = PROPERTY_CATEGORY[decl.prop]
      if (category === undefined) return
      let matchIndex = 0
      let m: RegExpExecArray | null
      NUMBER_RE.lastIndex = 0
      while ((m = NUMBER_RE.exec(decl.value)) !== null) {
        const px = unitToPx(parseFloat(m[1]), m[2])
        if (px === null) {
          matchIndex++
          continue
        }
        out.push({
          selector: rule.selector,
          property: decl.prop,
          category,
          raw: m[0],
          px,
          matchIndex,
        })
        matchIndex++
      }
    })
  })
  return { usages: out, root }
}

function usageIdOf(u: { selector: string; property: string; matchIndex: number }): string {
  return `${u.selector}|${u.property}|${u.matchIndex}`
}

function nearestNumeric(target: number, candidates: readonly { name: string; value: number }[]): { name: string; value: number; distance: number } | null {
  if (candidates.length === 0) return null
  let best = candidates[0]
  let bestD = Math.abs(target - best.value)
  for (let i = 1; i < candidates.length; i++) {
    const d = Math.abs(target - candidates[i].value)
    if (d < bestD) {
      best = candidates[i]
      bestD = d
    }
  }
  return { name: best.name, value: best.value, distance: bestD }
}

export interface NumericSnapOptions {
  readonly overrides?: NumericOverridesInput
  readonly tolerancePx?: Partial<Record<NumericCategory, number>>
}

export function snapNumericInCss(
  css: string,
  tokens: readonly SystemTokenManifestEntry[],
  opts: NumericSnapOptions = {},
): NumericSnapResult {
  const overrides = opts.overrides ?? {}
  const tolerance: Record<NumericCategory, number> = {
    ...TOLERANCE_PX,
    ...(opts.tolerancePx ?? {}),
  }

  // Partition tokens by category.
  const byCategory: Record<NumericCategory, { name: string; value: number }[]> = {
    spacing: [], sizing: [], shape: [], border: [],
  }
  const tokensByName = new Map<string, { value: number; category: NumericCategory }>()
  for (const t of tokens) {
    if (t.type !== 'number' || typeof t.value !== 'number') continue
    const cat = t.collection
    if (cat === 'spacing' || cat === 'sizing' || cat === 'shape' || cat === 'border') {
      byCategory[cat].push({ name: t.name, value: t.value })
      tokensByName.set(t.name, { value: t.value, category: cat })
    }
  }

  const { usages: rawUsages, root } = extractUsages(css)
  if (rawUsages.length === 0) return { snaps: [], adaptedCss: css }

  // Group by (category, px) — the snap key.
  type Group = { raw: string; px: number; category: NumericCategory; usages: RawUsage[] }
  const groups = new Map<string, Group>()
  for (const u of rawUsages) {
    const key = `${u.category}:${u.px}`
    const existing = groups.get(key)
    if (existing === undefined) {
      groups.set(key, { raw: u.raw, px: u.px, category: u.category, usages: [u] })
    } else {
      existing.usages.push(u)
    }
  }

  const acceptByUsageId = new Map<string, number>()

  const snaps: NumericSnap[] = []
  for (const group of groups.values()) {
    const candidates = byCategory[group.category]
    const algo = nearestNumeric(group.px, candidates)
    const algoName = algo?.name ?? null
    const algoValue = algo?.value ?? null
    const algoDistance = algo?.distance ?? Infinity

    // Value-level override key prefix: `value:<category>:<px>` (px serialised as JS number).
    const valueKey = `value:${group.category}:${group.px}`
    const valueOverride = overrides[valueKey]
    let valueTokenName: string | null = algoName
    let valueTokenValue: number | null = algoValue
    let valueDistance = algoDistance
    let valueAccepted = algo !== null && algo.distance <= tolerance[group.category]
    let valueManual = false
    if (valueOverride === 'skip') {
      valueAccepted = false
      valueManual = true
    } else if (typeof valueOverride === 'string') {
      const forced = tokensByName.get(valueOverride)
      if (forced !== undefined && forced.category === group.category) {
        valueTokenName = valueOverride
        valueTokenValue = forced.value
        valueDistance = Math.abs(group.px - forced.value)
        valueAccepted = true
        valueManual = true
      }
    }

    const usages: NumericUsage[] = []
    for (const u of group.usages) {
      const id = usageIdOf(u)
      const usageKey = `usage:${id}`
      let tokenName = valueTokenName
      let tokenValue = valueTokenValue
      let distance = valueDistance
      let accepted = valueAccepted
      let manualPerUsage = false
      let manualPerValue = valueManual

      const usageOverride = overrides[usageKey]
      if (usageOverride !== undefined) {
        manualPerUsage = true
        manualPerValue = false
        if (usageOverride === 'skip') {
          accepted = false
          tokenName = algoName
          tokenValue = algoValue
          distance = algoDistance
        } else {
          const forced = tokensByName.get(usageOverride)
          if (forced !== undefined && forced.category === u.category) {
            tokenName = usageOverride
            tokenValue = forced.value
            distance = Math.abs(u.px - forced.value)
            accepted = true
          } else {
            // Invalid override — fall back to algorithm pick (not value-level).
            tokenName = algoName
            tokenValue = algoValue
            distance = algoDistance
            accepted = algo !== null && algo.distance <= tolerance[u.category]
            manualPerUsage = false
          }
        }
      }

      if (accepted && tokenValue !== null) acceptByUsageId.set(id, tokenValue)

      usages.push({
        id,
        selector: u.selector,
        property: u.property,
        matchIndex: u.matchIndex,
        category: u.category,
        tokenName,
        tokenValue,
        distance,
        accepted,
        manualPerUsage,
        manualPerValue,
      })
    }

    snaps.push({
      raw: group.raw,
      px: group.px,
      category: group.category,
      valueLevelTokenName: valueTokenName,
      valueLevelTokenValue: valueTokenValue,
      valueLevelDistance: valueDistance,
      valueLevelAccepted: valueAccepted,
      valueLevelManual: valueManual,
      algorithmTokenName: algoName,
      algorithmDistance: algoDistance,
      usages,
      occurrences: usages.length,
    })
  }

  // Sort by category order then by occurrence count.
  const catOrder: Record<NumericCategory, number> = { spacing: 0, sizing: 1, shape: 2, border: 3 }
  snaps.sort((a, b) => {
    const co = catOrder[a.category] - catOrder[b.category]
    if (co !== 0) return co
    return b.occurrences - a.occurrences
  })

  // Rewrite CSS via the postcss AST so each usage is replaced position-aware.
  let adaptedCss = css
  if (root !== null && acceptByUsageId.size > 0) {
    root.walkRules((rule) => {
      rule.walkDecls((decl) => {
        if (PROPERTY_CATEGORY[decl.prop] === undefined) return
        let matchIndex = 0
        decl.value = decl.value.replace(NUMBER_RE, (lit, num: string, unit: string | undefined) => {
          const px = unitToPx(parseFloat(num), unit)
          if (px === null) {
            matchIndex++
            return lit
          }
          const id = `${rule.selector}|${decl.prop}|${matchIndex}`
          matchIndex++
          const replacement = acceptByUsageId.get(id)
          return replacement === undefined ? lit : `${replacement}px`
        })
      })
    })
    adaptedCss = root.toString()
  }

  return { snaps, adaptedCss }
}
