/**
 * @file Parse CSS `box-shadow` values into structured layers. Each layer carries inset flag,
 *       four numeric properties (offsetX, offsetY, blur, spread in px) and a colour literal.
 *       The parser tolerates the variations CSS authors actually write: omitted spread, omitted
 *       blur, comma-inside-rgba colours, `inset` either before or after the lengths, hex / rgb /
 *       rgba / hsl colours.
 * @module engine/custom-component/phase3-content/shadow-parser
 * @category engine
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 2.3 elevation pipeline -- Tur 1a (parser only, matching follows)
 */

import postcss from 'postcss'
import { normalizeColor } from '../shared/color-distance'

export interface ShadowLayer {
  readonly inset: boolean
  readonly offsetX: number
  readonly offsetY: number
  readonly blur: number
  readonly spread: number
  /** Lower-case hex (`#rrggbb`) when parseable. Falls back to raw literal otherwise. */
  readonly color: string
  /** Original raw value of this layer slice, kept for debugging / round-tripping. */
  readonly raw: string
}

export interface BoxShadowDeclaration {
  readonly selector: string
  readonly layers: readonly ShadowLayer[]
  /** Original `box-shadow:` declaration value as it appeared. */
  readonly raw: string
}

/**
 * Split a `box-shadow` value into individual shadow segments. Commas inside `rgb(...)`,
 * `rgba(...)`, `hsl(...)` etc. must NOT trigger a split.
 */
export function splitTopLevelCommas(value: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < value.length; i++) {
    const ch = value[i]
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ',' && depth === 0) {
      out.push(value.slice(start, i).trim())
      start = i + 1
    }
  }
  const tail = value.slice(start).trim()
  if (tail.length > 0) out.push(tail)
  return out
}

const LENGTH_RE = /^(-?\d*\.?\d+)(px|rem|em)?$/

function parseLengthPx(token: string): number | null {
  const m = LENGTH_RE.exec(token)
  if (m === null) return null
  const n = parseFloat(m[1])
  if (!Number.isFinite(n)) return null
  const unit = m[2]
  if (unit === undefined) return n === 0 ? 0 : null
  if (unit === 'px') return n
  if (unit === 'rem' || unit === 'em') return n * 16
  return null
}

/**
 * Tokenise a single shadow segment, treating `(...)` groups as atomic tokens so that colour
 * functions stay intact even when they contain spaces.
 */
function tokenise(segment: string): string[] {
  const out: string[] = []
  let depth = 0
  let buf = ''
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i]
    if (ch === '(') { depth++; buf += ch; continue }
    if (ch === ')') { depth--; buf += ch; continue }
    if (depth === 0 && /\s/.test(ch)) {
      if (buf.length > 0) { out.push(buf); buf = '' }
      continue
    }
    buf += ch
  }
  if (buf.length > 0) out.push(buf)
  return out
}

/**
 * Parse a single shadow segment (no commas). Returns a layer or null when the segment cannot be
 * resolved to a valid shadow.
 */
export function parseShadowSegment(segment: string): ShadowLayer | null {
  const tokens = tokenise(segment)
  if (tokens.length === 0) return null

  let inset = false
  const remaining: string[] = []
  for (const t of tokens) {
    if (t.toLowerCase() === 'inset') inset = true
    else remaining.push(t)
  }

  // Separate lengths (numeric with optional unit) from non-length tokens (colour).
  const lengths: number[] = []
  const nonLength: string[] = []
  for (const t of remaining) {
    const px = parseLengthPx(t)
    if (px !== null) lengths.push(px)
    else nonLength.push(t)
  }

  // Need at least offsetX + offsetY.
  if (lengths.length < 2) return null

  const offsetX = lengths[0]
  const offsetY = lengths[1]
  const blur = lengths[2] ?? 0
  const spread = lengths[3] ?? 0

  // Colour: take the first non-length token (CSS spec allows colour anywhere; in practice it's
  // at the end). Normalise to lowercase hex when possible.
  const colourRaw = nonLength[0] ?? '#000000'
  const colourHex = normalizeColor(colourRaw) ?? colourRaw.toLowerCase()

  return {
    inset,
    offsetX,
    offsetY,
    blur,
    spread,
    color: colourHex,
    raw: segment,
  }
}

export function parseBoxShadow(value: string): readonly ShadowLayer[] {
  const segments = splitTopLevelCommas(value)
  const out: ShadowLayer[] = []
  for (const s of segments) {
    const layer = parseShadowSegment(s)
    if (layer !== null) out.push(layer)
  }
  return out
}

/**
 * Walk the postcss AST and pull every `box-shadow` declaration with its parsed layers. Each
 * declaration is keyed by its selector so the Elevation tab can list `.toggle box-shadow ->
 * <preset>` rows one per declaration.
 */
export function extractBoxShadows(css: string): readonly BoxShadowDeclaration[] {
  const trimmed = css.trim()
  if (trimmed.length === 0) return []
  let root: postcss.Root
  try {
    root = postcss.parse(trimmed)
  } catch {
    return []
  }
  const out: BoxShadowDeclaration[] = []
  root.walkRules((rule) => {
    rule.walkDecls((decl) => {
      if (decl.prop !== 'box-shadow') return
      const layers = parseBoxShadow(decl.value)
      if (layers.length === 0) return
      out.push({ selector: rule.selector, layers, raw: decl.value })
    })
  })
  return out
}
