/**
 * @file Parse the CSS box-shadow value into individual shadow effects (drop/inset)
 * @module engine/custom-component/parse-box-shadow
 * @category engine
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — splits comma list at paren-depth zero, separates color from numerics, retains rawColor for override regen
 */

import { parseNumericToPx } from './numeric-parse'
import { normalizeColor } from './color-distance'

export interface ShadowEffect {
  readonly type: 'drop' | 'inset'
  readonly offsetX: number
  readonly offsetY: number
  readonly blur: number
  readonly spread: number
  /** The original raw color expression — preserved so we can rebuild the shadow if needed. */
  readonly rawColor: string
  /** Normalized hex (drops alpha) — used for token matching only. */
  readonly colorHex: string
}

/**
 * Split a comma-separated CSS value while respecting parentheses (so rgba(...) commas don't split).
 */
function splitTopLevel(value: string): string[] {
  const out: string[] = []
  let depth = 0
  let current = ''
  for (const ch of value) {
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ',' && depth === 0) {
      out.push(current.trim())
      current = ''
      continue
    }
    current += ch
  }
  if (current.trim().length > 0) out.push(current.trim())
  return out
}

const RGB_FUNC_PATTERN = /rgba?\([^)]+\)/i
const HSL_FUNC_PATTERN = /hsla?\([^)]+\)/i

function extractColor(input: string): { color: string | null; remainder: string } {
  for (const pattern of [RGB_FUNC_PATTERN, HSL_FUNC_PATTERN]) {
    const m = pattern.exec(input)
    if (m !== null) {
      const before = input.slice(0, m.index)
      const after = input.slice(m.index + m[0].length)
      return { color: m[0], remainder: `${before} ${after}`.replace(/\s+/g, ' ').trim() }
    }
  }
  const tokens = input.trim().split(/\s+/)
  for (let i = tokens.length - 1; i >= 0; i--) {
    const t = tokens[i]
    if (normalizeColor(t) !== null) {
      tokens.splice(i, 1)
      return { color: t, remainder: tokens.join(' ').trim() }
    }
  }
  return { color: null, remainder: input.trim() }
}

function parseSingleShadow(raw: string): ShadowEffect | null {
  let body = raw.trim()
  if (body.length === 0) return null

  const insetMatch = /\binset\b/i.exec(body)
  const inset = insetMatch !== null
  if (insetMatch !== null) {
    body = `${body.slice(0, insetMatch.index)}${body.slice(insetMatch.index + insetMatch[0].length)}`.trim()
  }

  const { color: rawColor, remainder } = extractColor(body)
  if (rawColor === null) return null
  const colorHex = normalizeColor(rawColor)
  if (colorHex === null) return null

  const nums = remainder.split(/\s+/).filter((n) => n.length > 0).map(parseNumericToPx)
  if (nums.length < 2) return null
  if (nums.some((n) => n === null)) return null
  const [offsetX, offsetY, blur, spread] = nums as readonly number[]

  return {
    type: inset ? 'inset' : 'drop',
    offsetX,
    offsetY,
    blur: blur ?? 0,
    spread: spread ?? 0,
    rawColor,
    colorHex,
  }
}

export function parseBoxShadow(value: string): readonly ShadowEffect[] {
  const trimmed = value.trim()
  if (trimmed === '' || trimmed === 'none') return []
  const segments = splitTopLevel(trimmed)
  const shadows: ShadowEffect[] = []
  for (const seg of segments) {
    const parsed = parseSingleShadow(seg)
    if (parsed !== null) shadows.push(parsed)
  }
  return shadows
}

/**
 * Rebuild a box-shadow CSS value, swapping in user-provided colors where present.
 * `colorByIndex[i]` overrides shadow i's color; absent indices keep the rawColor.
 */
export function rebuildBoxShadow(
  shadows: readonly ShadowEffect[],
  colorByIndex: Readonly<Record<number, string>>,
): string {
  return shadows.map((s, i) => {
    const color = colorByIndex[i] ?? s.rawColor
    const parts: string[] = []
    if (s.type === 'inset') parts.push('inset')
    parts.push(`${s.offsetX}px`, `${s.offsetY}px`, `${s.blur}px`, `${s.spread}px`, color)
    return parts.join(' ')
  }).join(', ')
}
