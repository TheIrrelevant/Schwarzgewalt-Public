/**
 * @file Typography token snap — font-family / font-size / font-weight matching against the DS
 *       typography manifest. Family is a string match (case- and quote-insensitive against the
 *       first family in the CSS list). Size and weight are nearest-numeric snaps within the
 *       typography collection. Same per-usage override + AST rewrite pattern as the other snaps.
 * @module engine/custom-component/phase3-content/token-snap-typography
 * @category engine
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 2.2 — typography snap (family, size, weight)
 */

import postcss from 'postcss'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'

export type TypographyKind = 'family' | 'size' | 'weight'

export type TypographyOverrideValue = string | 'skip'
export type TypographyOverridesInput = Readonly<Record<string, TypographyOverrideValue>>

export interface TypographyUsage {
  readonly id: string
  readonly selector: string
  readonly property: string
  readonly matchIndex: number
  readonly kind: TypographyKind
  readonly tokenName: string | null
  readonly tokenValue: string | number | null
  readonly distance: number
  readonly accepted: boolean
  readonly manualPerUsage: boolean
  readonly manualPerValue: boolean
}

export interface TypographySnap {
  readonly raw: string
  readonly normalized: string | number
  readonly kind: TypographyKind
  readonly valueLevelTokenName: string | null
  readonly valueLevelTokenValue: string | number | null
  readonly valueLevelDistance: number
  readonly valueLevelAccepted: boolean
  readonly valueLevelManual: boolean
  readonly algorithmTokenName: string | null
  readonly algorithmDistance: number
  readonly usages: readonly TypographyUsage[]
  readonly occurrences: number
}

export interface TypographySnapResult {
  readonly snaps: readonly TypographySnap[]
  readonly adaptedCss: string
}

const TOLERANCE_SIZE_PX = 2
const TOLERANCE_WEIGHT = 50

const NUMBER_RE = /(-?\d*\.?\d+)(px|rem|em)?\b/

function parseSizePx(value: string): number | null {
  const m = NUMBER_RE.exec(value)
  if (m === null) return null
  const n = parseFloat(m[1])
  const unit = m[2]
  if (unit === undefined) return n === 0 ? 0 : null
  if (unit === 'px') return n
  if (unit === 'rem' || unit === 'em') return n * 16
  return null
}

function parseWeight(value: string): number | null {
  const trimmed = value.trim().toLowerCase()
  const named: Record<string, number> = {
    normal: 400,
    bold: 700,
    lighter: 300,
    bolder: 800,
  }
  if (named[trimmed] !== undefined) return named[trimmed]
  const n = parseInt(trimmed, 10)
  return Number.isFinite(n) && n >= 1 && n <= 1000 ? n : null
}

function parseFirstFamily(value: string): string | null {
  // `"Open Sans", Helvetica, sans-serif` -> `Open Sans`
  const first = value.split(',')[0]?.trim()
  if (first === undefined || first.length === 0) return null
  return first.replace(/^["']|["']$/g, '').trim()
}

interface RawUsage {
  readonly selector: string
  readonly property: string
  readonly kind: TypographyKind
  readonly raw: string
  readonly normalized: string | number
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
      if (decl.prop === 'font-family') {
        const fam = parseFirstFamily(decl.value)
        if (fam !== null) {
          out.push({ selector: rule.selector, property: decl.prop, kind: 'family', raw: decl.value, normalized: fam.toLowerCase(), matchIndex: 0 })
        }
      } else if (decl.prop === 'font-size') {
        const px = parseSizePx(decl.value)
        if (px !== null) {
          out.push({ selector: rule.selector, property: decl.prop, kind: 'size', raw: decl.value, normalized: px, matchIndex: 0 })
        }
      } else if (decl.prop === 'font-weight') {
        const w = parseWeight(decl.value)
        if (w !== null) {
          out.push({ selector: rule.selector, property: decl.prop, kind: 'weight', raw: decl.value, normalized: w, matchIndex: 0 })
        }
      }
    })
  })
  return { usages: out, root }
}

function usageIdOf(u: { selector: string; property: string; matchIndex: number }): string {
  return `${u.selector}|${u.property}|${u.matchIndex}`
}

interface FamilyCandidate { name: string; value: string; valueLower: string }
interface NumericCandidate { name: string; value: number }

function pickFamily(target: string, candidates: readonly FamilyCandidate[]): { name: string; value: string; distance: number } | null {
  for (const c of candidates) {
    if (c.valueLower === target) return { name: c.name, value: c.value, distance: 0 }
  }
  // Fallback — substring containment in either direction (e.g. CSS asks for "Open Sans Display"
  // and the DS has "Open Sans"). Distance = abs length diff so the UI can show "close but not
  // identical".
  for (const c of candidates) {
    if (c.valueLower.includes(target) || target.includes(c.valueLower)) {
      return { name: c.name, value: c.value, distance: Math.abs(c.valueLower.length - target.length) }
    }
  }
  return null
}

function pickNumeric(target: number, candidates: readonly NumericCandidate[]): { name: string; value: number; distance: number } | null {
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

export interface TypographySnapOptions {
  readonly overrides?: TypographyOverridesInput
  readonly toleranceSizePx?: number
  readonly toleranceWeight?: number
}

export function snapTypographyInCss(
  css: string,
  tokens: readonly SystemTokenManifestEntry[],
  opts: TypographySnapOptions = {},
): TypographySnapResult {
  const overrides = opts.overrides ?? {}
  const sizeTol = opts.toleranceSizePx ?? TOLERANCE_SIZE_PX
  const weightTol = opts.toleranceWeight ?? TOLERANCE_WEIGHT

  const familyCandidates: FamilyCandidate[] = []
  const sizeCandidates: NumericCandidate[] = []
  const weightCandidates: NumericCandidate[] = []
  const tokenByName = new Map<string, SystemTokenManifestEntry>()

  for (const t of tokens) {
    if (t.collection !== 'typography') continue
    tokenByName.set(t.name, t)
    if (t.type === 'string' && typeof t.value === 'string' && t.name.startsWith('font-') && !t.name.includes('size') && !t.name.includes('weight')) {
      // Skip metadata-ish font-* string tokens that aren't actual family names (e.g.
      // `font-heading-italic = true`).
      if (t.value === 'true' || t.value === 'false') continue
      familyCandidates.push({ name: t.name, value: t.value, valueLower: t.value.toLowerCase() })
    } else if (t.type === 'number' && typeof t.value === 'number') {
      if (t.name.includes('size')) sizeCandidates.push({ name: t.name, value: t.value })
      else if (t.name.includes('weight')) weightCandidates.push({ name: t.name, value: t.value })
    }
  }

  const { usages: rawUsages, root } = extractUsages(css)
  if (rawUsages.length === 0) return { snaps: [], adaptedCss: css }

  // Group by (kind, normalized).
  type Group = { raw: string; normalized: string | number; kind: TypographyKind; usages: RawUsage[] }
  const groups = new Map<string, Group>()
  for (const u of rawUsages) {
    const key = `${u.kind}:${u.normalized}`
    const existing = groups.get(key)
    if (existing === undefined) {
      groups.set(key, { raw: u.raw, normalized: u.normalized, kind: u.kind, usages: [u] })
    } else {
      existing.usages.push(u)
    }
  }

  const acceptByUsageId = new Map<string, string | number>()

  const snaps: TypographySnap[] = []
  for (const group of groups.values()) {
    let algoName: string | null = null
    let algoValue: string | number | null = null
    let algoDistance = Infinity
    if (group.kind === 'family') {
      const r = pickFamily(group.normalized as string, familyCandidates)
      if (r !== null) { algoName = r.name; algoValue = r.value; algoDistance = r.distance }
    } else if (group.kind === 'size') {
      const r = pickNumeric(group.normalized as number, sizeCandidates)
      if (r !== null) { algoName = r.name; algoValue = r.value; algoDistance = r.distance }
    } else {
      const r = pickNumeric(group.normalized as number, weightCandidates)
      if (r !== null) { algoName = r.name; algoValue = r.value; algoDistance = r.distance }
    }

    const tol = group.kind === 'family' ? 0 : group.kind === 'size' ? sizeTol : weightTol
    const algoAccepted = algoName !== null && algoDistance <= tol

    const valueKey = `tprop:${group.kind}:${group.normalized}`
    const valueOverride = overrides[valueKey]
    let valueTokenName: string | null = algoName
    let valueTokenValue: string | number | null = algoValue
    let valueDistance = algoDistance
    let valueAccepted = algoAccepted
    let valueManual = false
    if (valueOverride === 'skip') {
      valueAccepted = false
      valueManual = true
    } else if (typeof valueOverride === 'string') {
      const forced = tokenByName.get(valueOverride)
      if (forced !== undefined) {
        valueTokenName = forced.name
        valueTokenValue = forced.value
        valueDistance = group.kind === 'family'
          ? (typeof forced.value === 'string' && forced.value.toLowerCase() === (group.normalized as string) ? 0 : 1)
          : Math.abs((group.normalized as number) - (forced.value as number))
        valueAccepted = true
        valueManual = true
      }
    }

    const usages: TypographyUsage[] = []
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
          const forced = tokenByName.get(usageOverride)
          if (forced !== undefined) {
            tokenName = forced.name
            tokenValue = forced.value
            distance = group.kind === 'family'
              ? (typeof forced.value === 'string' && forced.value.toLowerCase() === (group.normalized as string) ? 0 : 1)
              : Math.abs((group.normalized as number) - (forced.value as number))
            accepted = true
          } else {
            tokenName = algoName
            tokenValue = algoValue
            distance = algoDistance
            accepted = algoAccepted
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
        kind: u.kind,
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
      normalized: group.normalized,
      kind: group.kind,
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

  // Rewrite CSS — for family, replace the first family name; for size/weight, replace the
  // declaration value with the token's resolved value.
  let adaptedCss = css
  if (root !== null && acceptByUsageId.size > 0) {
    root.walkRules((rule) => {
      rule.walkDecls((decl) => {
        const id = `${rule.selector}|${decl.prop}|0`
        const replacement = acceptByUsageId.get(id)
        if (replacement === undefined) return
        if (decl.prop === 'font-family' && typeof replacement === 'string') {
          // Replace first family token, keep the rest of the stack.
          const parts = decl.value.split(',').map((p, i) => i === 0 ? `"${replacement}"` : p)
          decl.value = parts.join(',')
        } else if (decl.prop === 'font-size' && typeof replacement === 'number') {
          decl.value = `${replacement}px`
        } else if (decl.prop === 'font-weight' && typeof replacement === 'number') {
          decl.value = String(replacement)
        }
      })
    })
    adaptedCss = root.toString()
  }

  return { snaps, adaptedCss }
}
