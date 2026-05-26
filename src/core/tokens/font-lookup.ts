/**
 * @file Font family lookup and font metadata resolution
 * @module core/tokens/font-lookup
 * @category core
 *
 * Font Lookup — resolves typography metadata from the live Figma registry
 * and a small local fallback catalog for preset classification.
 */
import { FONT_CATALOG } from '../../data/font-catalog'
import type { AvailableFigmaFont } from '../../types/figma-fonts'

export interface FontMeta {
  name: string
  weights: number[]
  italic: boolean
  variable: boolean
  brand?: boolean
  local?: boolean
}

/* ── Indexed lookup map ────────────────────────────── */

const fontMap = new Map<string, FontMeta>()
for (const f of FONT_CATALOG) {
  fontMap.set(f.name, f)
}

function normalizeFontName(value: string): string {
  return value.trim().toLowerCase()
}

function getLiveFont(name: string, liveFonts?: AvailableFigmaFont[]): AvailableFigmaFont | undefined {
  if (!liveFonts || liveFonts.length === 0) {
    return undefined
  }

  const target = normalizeFontName(name)
  return liveFonts.find((font) => normalizeFontName(font.family) === target)
}

/* ── Public API ────────────────────────────────────── */

/** Full metadata for a font. Returns undefined if not in library. */
export function getFontMeta(name: string): FontMeta | undefined {
  return fontMap.get(name)
}

/**
 * Available weight values for a font.
 * - Variable fonts → full 100–900 range (browser interpolates)
 * - Unknown fonts  → full range (safe fallback)
 * - Catalog fonts  → only the weights listed in the local fallback catalog
 */
export function getAvailableWeights(name: string, liveFonts?: AvailableFigmaFont[]): number[] {
  const liveFont = getLiveFont(name, liveFonts)
  if (liveFont && liveFont.weights.length > 0) {
    return liveFont.weights
  }

  const meta = fontMap.get(name)
  if (!meta || meta.variable) return [100, 200, 300, 400, 500, 600, 700, 800, 900]
  return meta.weights
}

/**
 * Snap a desired weight to the nearest available weight.
 * If exact match exists, returns it. Otherwise picks closest value.
 * On tie, prefers the lighter weight.
 */
export function nearestWeight(desired: number, available: number[]): number {
  if (available.length === 0) return desired
  if (available.includes(desired)) return desired
  return available.reduce((prev, curr) => {
    const diffCurr = Math.abs(curr - desired)
    const diffPrev = Math.abs(prev - desired)
    if (diffCurr < diffPrev) return curr
    if (diffCurr === diffPrev) return Math.min(prev, curr) // prefer lighter
    return prev
  })
}

/** Whether the font supports continuous weight interpolation. */
export function isVariableFont(name: string): boolean {
  return fontMap.get(name)?.variable ?? false
}

/** Whether the font has italic variants. */
export function hasItalic(name: string, liveFonts?: AvailableFigmaFont[]): boolean {
  const liveFont = getLiveFont(name, liveFonts)
  if (liveFont) {
    return liveFont.italic
  }

  return fontMap.get(name)?.italic ?? false
}

export function isFontAvailable(name: string, liveFonts?: AvailableFigmaFont[]): boolean {
  return getLiveFont(name, liveFonts) !== undefined
}
