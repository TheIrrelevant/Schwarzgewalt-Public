/**
 * @file snap-elevation -- pure function. Scans CSS for `box-shadow` rules and groups them by
 *       shadow signature (layer count + each layer's type/offset/blur/spread/color). Each
 *       unique signature becomes an ElevationSnap with the list of selectors that produce it;
 *       the Builder phase Elevation tab uses this to let the user bind a Figma elevation token
 *       (or per-layer sub-tokens) per signature (bulk) or per usage (expand).
 * @module engine/custom-component/phase3-content/snap-elevation
 * @category engine
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 -- CSS box-shadow signature grouping with bulk + per-usage keys
 * @depends ../shared/parse-box-shadow.ts
 * @depends ../../../../node_modules/postcss
 */

import postcss, { type Declaration, type Rule } from 'postcss'
import { parseBoxShadow, type ShadowEffect } from '../shared/parse-box-shadow'

export interface ElevationLayer {
  readonly type: 'drop' | 'inset'
  readonly offsetX: number
  readonly offsetY: number
  readonly blur: number
  readonly spread: number
  readonly colorHex: string
}

export interface ElevationSignature {
  readonly layers: readonly ElevationLayer[]
}

export interface ElevationUsage {
  readonly selector: string
  readonly usageKey: string
}

export interface ElevationSnap {
  readonly signatureKey: string
  readonly signature: ElevationSignature
  readonly usages: readonly ElevationUsage[]
  readonly occurrences: number
}

function layerOf(s: ShadowEffect): ElevationLayer {
  return {
    type: s.type,
    offsetX: s.offsetX,
    offsetY: s.offsetY,
    blur: s.blur,
    spread: s.spread,
    colorHex: s.colorHex,
  }
}

function signatureKeyFor(sig: ElevationSignature): string {
  return sig.layers
    .map((l) => `${l.type}|${l.offsetX}|${l.offsetY}|${l.blur}|${l.spread}|${l.colorHex}`)
    .join('::')
}

function splitSelectorList(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

/**
 * Extract elevation snaps from raw CSS. Every rule with a `box-shadow` declaration contributes
 * one usage per compound selector. Usages are grouped by canonical signature key (layer-by-layer
 * type + numeric + color); signatures with the most occurrences sort first.
 *
 * `usageKey` is selector-scoped so the per-usage override map keeps unique entries even when
 * two selectors land on the same signature.
 */
export function snapElevationInCss(css: string): readonly ElevationSnap[] {
  const trimmed = css.trim()
  if (trimmed.length === 0) return []

  let root: postcss.Root
  try {
    root = postcss.parse(trimmed)
  } catch {
    return []
  }

  const groups = new Map<string, { signature: ElevationSignature; usages: ElevationUsage[] }>()

  root.walkRules((rule: Rule) => {
    let lastShadowValue: string | null = null
    rule.walkDecls((decl: Declaration) => {
      if (decl.prop.toLowerCase() === 'box-shadow') lastShadowValue = decl.value.trim()
    })
    if (lastShadowValue === null) return
    const shadows = parseBoxShadow(lastShadowValue)
    if (shadows.length === 0) return
    const signature: ElevationSignature = { layers: shadows.map(layerOf) }
    const key = signatureKeyFor(signature)
    const compounds = splitSelectorList(rule.selector)
    for (const compound of compounds) {
      const usage: ElevationUsage = {
        selector: compound,
        usageKey: `${key}@${compound}`,
      }
      const existing = groups.get(key)
      if (existing === undefined) {
        groups.set(key, { signature, usages: [usage] })
      } else {
        existing.usages.push(usage)
      }
    }
  })

  const snaps: ElevationSnap[] = []
  for (const [key, { signature, usages }] of groups.entries()) {
    snaps.push({
      signatureKey: key,
      signature,
      usages,
      occurrences: usages.length,
    })
  }
  snaps.sort((a, b) => {
    if (b.occurrences !== a.occurrences) return b.occurrences - a.occurrences
    return a.signatureKey.localeCompare(b.signatureKey)
  })

  return snaps
}

/**
 * Human-readable one-liner for an ElevationSignature -- used by the Elevation tab row label.
 * Examples:
 *   "drop 0/2/4/0 · #00000040"
 *   "drop 0/4/8/0 · #00000033 + inset 2/2/4/0 · #ffffff20"
 */
export function formatElevationSignature(sig: ElevationSignature): string {
  if (sig.layers.length === 0) return '(no shadow)'
  return sig.layers
    .map((l) => {
      const dims = `${l.offsetX}/${l.offsetY}/${l.blur}/${l.spread}`
      return `${l.type} ${dims} · ${l.colorHex}`
    })
    .join(' + ')
}
