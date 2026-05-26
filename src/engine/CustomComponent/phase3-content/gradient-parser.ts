/**
 * @file Pure CSS gradient -> Figma gradient paint parser. Reads computed `background-image`
 *       values produced by browser CSSOM (which normalise input to canonical form), classifies
 *       them as linear / radial, and produces a structured representation the walker can wrap
 *       in a WalkerGradientFill. Browser-normalised input means we can assume:
 *         - colours are `rgb(...)` / `rgba(...)` (no named or hex colours from computed style)
 *         - whitespace and capitalisation are consistent
 *         - functional notation is well-formed
 *
 *       Output gradientTransform is the Figma 2x3 matrix mapping unit-square coordinates so the
 *       gradient runs from x=0 to x=1 in the transformed space. Linear gradients pivot around
 *       the box centre and span the box diagonal at the configured angle; radial gradients
 *       always centre at the box midpoint with the smaller axis scaled to 1.
 *
 * @module engine/custom-component/phase3-content/gradient-parser
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 4.3 -- linear-gradient parser + Figma transform builder (v1 angle / `to <side>` /
 *              percentage stops; radial-gradient stub follows in 4.4).
 */

import type { WalkerColor } from './walker-types'

export interface GradientStop {
  /** Position along the gradient line, 0..1. */
  readonly position: number
  readonly color: WalkerColor
}

export interface LinearGradientSpec {
  readonly kind: 'linear'
  /** CSS angle in degrees, normalised to [0, 360). 0deg = `to top`, 90deg = `to right`. */
  readonly angle: number
  readonly stops: readonly GradientStop[]
}

export interface RadialGradientSpec {
  readonly kind: 'radial'
  readonly stops: readonly GradientStop[]
}

export type GradientSpec = LinearGradientSpec | RadialGradientSpec

const TO_SIDE_ANGLES: Record<string, number> = {
  'to top': 0,
  'to right top': 45,
  'to top right': 45,
  'to right': 90,
  'to right bottom': 135,
  'to bottom right': 135,
  'to bottom': 180,
  'to left bottom': 225,
  'to bottom left': 225,
  'to left': 270,
  'to left top': 315,
  'to top left': 315,
}

/**
 * Split a parenthesised CSS function argument list at top-level commas, leaving commas inside
 * nested function calls (e.g. `rgb(0, 0, 0)`) intact.
 */
export function splitTopLevelArgs(input: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ',' && depth === 0) {
      out.push(input.slice(start, i).trim())
      start = i + 1
    }
  }
  const tail = input.slice(start).trim()
  if (tail.length > 0) out.push(tail)
  return out
}

/** Parse `rgb(r, g, b)` / `rgba(r, g, b, a)` into a WalkerColor (0..1 components). */
export function parseRgbColor(value: string): WalkerColor | null {
  const m = value.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*(?:,\s*(\d+(?:\.\d+)?)\s*)?\)$/i,
  )
  if (!m) return null
  const r = Number(m[1]) / 255
  const g = Number(m[2]) / 255
  const b = Number(m[3]) / 255
  const a = m[4] !== undefined ? Number(m[4]) : 1
  if (a === 0) return null
  return { r, g, b, a }
}

/** Split a stop token into colour fragment + optional position fragment(s). */
export function splitStopTokens(input: string): { color: string; positions: string[] } {
  // The colour may be a function call `rgb(...)` followed by a position. Tokenise respecting
  // parenthesis depth so we don't break the colour.
  const tokens: string[] = []
  let depth = 0
  let buf = ''
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (ch === '(') { depth++; buf += ch; continue }
    if (ch === ')') { depth--; buf += ch; continue }
    if (depth === 0 && /\s/.test(ch)) {
      if (buf.length > 0) { tokens.push(buf); buf = '' }
      continue
    }
    buf += ch
  }
  if (buf.length > 0) tokens.push(buf)
  if (tokens.length === 0) return { color: '', positions: [] }
  return { color: tokens[0], positions: tokens.slice(1) }
}

/**
 * Parse a position token (`50%` -> 0.5; `0` -> 0; bare numbers default to 0..1 fraction).
 * Returns null when the token is not a recognisable position.
 */
export function parsePosition(token: string): number | null {
  const pct = token.match(/^(-?\d*\.?\d+)\s*%$/)
  if (pct) {
    const v = Number.parseFloat(pct[1]) / 100
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : null
  }
  // Pixel positions and unitless values are not part of the v1 contract -- skip.
  return null
}

/**
 * Distribute positions across a stop list. CSS spec: the first stop defaults to 0%, the last to
 * 100%; intermediate stops without explicit positions split the remaining range linearly between
 * the nearest defined positions.
 */
export function fillStopPositions(rawPositions: readonly (number | null)[]): readonly number[] {
  const n = rawPositions.length
  if (n === 0) return []
  const result: (number | null)[] = rawPositions.slice()
  if (result[0] === null) result[0] = 0
  if (result[n - 1] === null) result[n - 1] = 1
  let i = 0
  while (i < n) {
    if (result[i] !== null) { i++; continue }
    // Find next defined position.
    let j = i
    while (j < n && result[j] === null) j++
    const prev = result[i - 1] ?? 0
    const next = result[j] ?? 1
    const gaps = j - i + 1
    for (let k = 0; k < j - i; k++) {
      result[i + k] = prev + ((next - prev) * (k + 1)) / gaps
    }
    i = j
  }
  // Enforce monotonic non-decreasing (CSS forces later stops to be >= earlier ones).
  for (let k = 1; k < n; k++) {
    if ((result[k] as number) < (result[k - 1] as number)) {
      result[k] = result[k - 1]
    }
  }
  return result as readonly number[]
}

/**
 * Parse a CSS computed-form `linear-gradient(...)` value into a structured spec. Returns null
 * for unsupported v1 forms: repeating gradients, conic gradients, `<length>` stop positions, or
 * non-rgb colours (browsers normalise to rgb in computed style, so this is rare).
 */
export function parseLinearGradient(value: string): LinearGradientSpec | null {
  const trimmed = value.trim()
  if (!trimmed.startsWith('linear-gradient(')) return null
  if (!trimmed.endsWith(')')) return null
  const inner = trimmed.slice('linear-gradient('.length, -1).trim()
  if (inner.length === 0) return null

  const args = splitTopLevelArgs(inner)
  if (args.length < 2) return null

  let angle = 180 // CSS default: `to bottom`
  let stopArgs = args
  const first = args[0]
  const angleDeg = first.match(/^(-?\d+(?:\.\d+)?)\s*deg$/i)
  if (angleDeg) {
    angle = Number.parseFloat(angleDeg[1])
    stopArgs = args.slice(1)
  } else if (first.toLowerCase().startsWith('to ')) {
    const key = first.toLowerCase().replace(/\s+/g, ' ').trim()
    const mapped = TO_SIDE_ANGLES[key]
    if (mapped === undefined) return null
    angle = mapped
    stopArgs = args.slice(1)
  } else if (first.match(/^(-?\d+(?:\.\d+)?)\s*(turn|rad|grad)$/i)) {
    // Non-deg angle units are out of scope for v1.
    return null
  }
  // Else: no angle / direction prefix -> default 180deg.

  const rawColors: WalkerColor[] = []
  const rawPositions: (number | null)[] = []
  for (const arg of stopArgs) {
    const { color, positions } = splitStopTokens(arg)
    const colorValue = parseRgbColor(color)
    if (!colorValue) continue
    if (positions.length === 0) {
      rawColors.push(colorValue)
      rawPositions.push(null)
      continue
    }
    // CSS supports double-position syntax `rgb(0,0,0) 0% 50%` meaning two stops with the same
    // colour at two positions. Expand each position into its own stop.
    for (const posToken of positions) {
      const pos = parsePosition(posToken)
      if (pos === null) {
        // Bail out if we hit an unsupported position form -- gradient becomes unrepresentable.
        return null
      }
      rawColors.push(colorValue)
      rawPositions.push(pos)
    }
  }
  if (rawColors.length < 2) return null

  const positions = fillStopPositions(rawPositions)
  const stops: GradientStop[] = rawColors.map((color, i) => ({ color, position: positions[i] }))

  // Normalise angle to [0, 360).
  const normalisedAngle = ((angle % 360) + 360) % 360

  return { kind: 'linear', angle: normalisedAngle, stops }
}

/**
 * Build the Figma gradientTransform 2x3 matrix that maps unit-square coordinates such that the
 * gradient runs from x=0 to x=1 in the transformed space. The gradient line crosses the box
 * centre (0.5, 0.5) and points along the CSS angle, where 0deg = `to top`, 90deg = `to right`,
 * 180deg = `to bottom`, 270deg = `to left`.
 *
 * Output shape matches the Figma plugin API's `Transform` (3-cols-by-2-rows).
 */
export function gradientTransformFromAngle(angle: number): readonly [readonly [number, number, number], readonly [number, number, number]] {
  // Direction vector in CSS terms (box coords: +x right, +y down). 0deg -> (0, -1) = up.
  const rad = (angle * Math.PI) / 180
  const dx = Math.sin(rad)
  const dy = -Math.cos(rad)
  // Start point of gradient line: centre minus half the diagonal projection.
  // For a unit box, the gradient line length is the full diagonal projection so the gradient
  // covers the entire box; CSS specifies "magic corners" so we approximate by spanning the box.
  const sx = 0.5 - dx / 2
  const sy = 0.5 - dy / 2
  // The end point is centre + half the direction vector.
  const ex = 0.5 + dx / 2
  const ey = 0.5 + dy / 2
  const ddx = ex - sx
  const ddy = ey - sy
  const lenSq = ddx * ddx + ddy * ddy || 1
  const a = ddx / lenSq
  const b = ddy / lenSq
  const c = -sx * a - sy * b
  const d = -ddy / lenSq
  const e = ddx / lenSq
  const f = -sx * d - sy * e
  return [
    [round6(a), round6(b), round6(c)],
    [round6(d), round6(e), round6(f)],
  ]
}

function round6(n: number): number {
  return Math.round(n * 1e6) / 1e6
}

/**
 * Parse a CSS computed-form `radial-gradient(...)` value into a structured spec. v1 supports
 * only the stop-list form -- shape / size / position prefixes are stripped if present but their
 * geometric effect is not reproduced. Output gradientTransform (when paired with
 * `radialGradientTransform()` below) renders a centred ellipse covering the box.
 */
export function parseRadialGradient(value: string): RadialGradientSpec | null {
  const trimmed = value.trim()
  if (!trimmed.startsWith('radial-gradient(')) return null
  if (!trimmed.endsWith(')')) return null
  const inner = trimmed.slice('radial-gradient('.length, -1).trim()
  if (inner.length === 0) return null

  const args = splitTopLevelArgs(inner)
  if (args.length < 2) return null

  // Strip a leading shape / size / position prefix when present. The prefix doesn't start with a
  // colour function and doesn't parse as a colour stop -- detect via "does it begin with rgb / rgba".
  let stopArgs = args
  const first = args[0].toLowerCase()
  const looksLikeStop = first.startsWith('rgb(') || first.startsWith('rgba(')
  if (!looksLikeStop) {
    stopArgs = args.slice(1)
  }
  if (stopArgs.length < 2) return null

  const rawColors: WalkerColor[] = []
  const rawPositions: (number | null)[] = []
  for (const arg of stopArgs) {
    const { color, positions } = splitStopTokens(arg)
    const colorValue = parseRgbColor(color)
    if (!colorValue) continue
    if (positions.length === 0) {
      rawColors.push(colorValue)
      rawPositions.push(null)
      continue
    }
    for (const posToken of positions) {
      const pos = parsePosition(posToken)
      if (pos === null) return null
      rawColors.push(colorValue)
      rawPositions.push(pos)
    }
  }
  if (rawColors.length < 2) return null

  const positions = fillStopPositions(rawPositions)
  const stops: GradientStop[] = rawColors.map((color, i) => ({ color, position: positions[i] }))
  return { kind: 'radial', stops }
}

/**
 * Figma transform for a centred radial gradient covering the unit-square. The transform maps
 * (0.5, 0.5) -> centre and (1, 0.5) / (0.5, 1) -> radial extents. v1 uses the identity-like
 * configuration so a circle / ellipse fills the box; shape / size / position keywords from CSS
 * are not reproduced.
 */
export function radialGradientTransform(): readonly [readonly [number, number, number], readonly [number, number, number]] {
  return [
    [1, 0, 0],
    [0, 1, 0],
  ]
}
