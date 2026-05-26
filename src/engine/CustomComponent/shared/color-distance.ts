/**
 * @file Color distance — sRGB hex → CIE Lab + ΔE CIE76
 * @module engine/custom-component/color-distance
 * @category engine
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — P3 nearest-neighbour color matcher for the token suggester
 */

export interface Lab {
  readonly L: number
  readonly a: number
  readonly b: number
}

const HEX3_PATTERN = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i
const HEX6_PATTERN = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i
const RGB_PATTERN = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[\d.]+\s*)?\)$/i
// hsl(120, 50%, 25%) or hsla(120, 50%, 25%, 0.5); also handles space-separated modern syntax
// `hsl(120 50% 25%)` / `hsl(120 50% 25% / 0.5)`.
const HSL_PATTERN_COMMA = /^hsla?\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*(?:,\s*[\d.]+\s*)?\)$/i
const HSL_PATTERN_SPACE = /^hsla?\(\s*(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%\s*(?:\/\s*[\d.]+\s*)?\)$/i

const NAMED_COLORS: Readonly<Record<string, string>> = {
  black: '#000000', white: '#ffffff', red: '#ff0000', green: '#008000',
  blue: '#0000ff', yellow: '#ffff00', cyan: '#00ffff', magenta: '#ff00ff',
  silver: '#c0c0c0', gray: '#808080', grey: '#808080', maroon: '#800000',
  olive: '#808000', purple: '#800080', teal: '#008080', navy: '#000080',
  orange: '#ffa500', pink: '#ffc0cb', brown: '#a52a2a', transparent: '#000000',
}

export function parseHexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = hex.trim()
  const m6 = HEX6_PATTERN.exec(h)
  if (m6 !== null) {
    return {
      r: parseInt(m6[1], 16),
      g: parseInt(m6[2], 16),
      b: parseInt(m6[3], 16),
    }
  }
  const m3 = HEX3_PATTERN.exec(h)
  if (m3 !== null) {
    return {
      r: parseInt(m3[1] + m3[1], 16),
      g: parseInt(m3[2] + m3[2], 16),
      b: parseInt(m3[3] + m3[3], 16),
    }
  }
  return null
}

export function parseColorToRgb(value: string): { r: number; g: number; b: number } | null {
  const v = value.trim().toLowerCase()
  const hex = parseHexToRgb(v)
  if (hex !== null) return hex

  const named = NAMED_COLORS[v]
  if (named !== undefined) return parseHexToRgb(named)

  const rgb = RGB_PATTERN.exec(v)
  if (rgb !== null) {
    const r = parseInt(rgb[1], 10)
    const g = parseInt(rgb[2], 10)
    const b = parseInt(rgb[3], 10)
    if ([r, g, b].every((n) => n >= 0 && n <= 255)) {
      return { r, g, b }
    }
  }

  const hsl = HSL_PATTERN_COMMA.exec(v) ?? HSL_PATTERN_SPACE.exec(v)
  if (hsl !== null) {
    const h = parseFloat(hsl[1])
    const s = parseFloat(hsl[2]) / 100
    const l = parseFloat(hsl[3]) / 100
    return hslToRgb(h, s, l)
  }

  return null
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hue = ((h % 360) + 360) % 360 / 360
  if (s === 0) {
    const v = Math.round(l * 255)
    return { r: v, g: v, b: v }
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const k = (t: number) => {
    let x = t
    if (x < 0) x += 1
    if (x > 1) x -= 1
    if (x < 1 / 6) return p + (q - p) * 6 * x
    if (x < 1 / 2) return q
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
    return p
  }
  return {
    r: Math.round(k(hue + 1 / 3) * 255),
    g: Math.round(k(hue) * 255),
    b: Math.round(k(hue - 1 / 3) * 255),
  }
}

function rgbToHex(rgb: { r: number; g: number; b: number }): string {
  const to = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${to(rgb.r)}${to(rgb.g)}${to(rgb.b)}`
}

export function normalizeColor(value: string): string | null {
  const rgb = parseColorToRgb(value)
  return rgb === null ? null : rgbToHex(rgb)
}

function srgbToLinear(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function rgbToXyz(r: number, g: number, b: number): { x: number; y: number; z: number } {
  const R = srgbToLinear(r)
  const G = srgbToLinear(g)
  const B = srgbToLinear(b)
  return {
    x: R * 0.4124564 + G * 0.3575761 + B * 0.1804375,
    y: R * 0.2126729 + G * 0.7151522 + B * 0.0721750,
    z: R * 0.0193339 + G * 0.1191920 + B * 0.9503041,
  }
}

function xyzToLab(x: number, y: number, z: number): Lab {
  const Xn = 0.95047
  const Yn = 1.00000
  const Zn = 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const fx = f(x / Xn)
  const fy = f(y / Yn)
  const fz = f(z / Zn)
  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  }
}

export function hexToLab(hex: string): Lab | null {
  const rgb = parseColorToRgb(hex)
  if (rgb === null) return null
  const xyz = rgbToXyz(rgb.r, rgb.g, rgb.b)
  return xyzToLab(xyz.x, xyz.y, xyz.z)
}

export function deltaE(a: Lab, b: Lab): number {
  const dL = a.L - b.L
  const da = a.a - b.a
  const db = a.b - b.b
  return Math.sqrt(dL * dL + da * da + db * db)
}

export interface NearestColorResult {
  readonly index: number
  readonly distance: number
}

export function findNearestColor(targetHex: string, candidates: readonly string[]): NearestColorResult | null {
  const target = hexToLab(targetHex)
  if (target === null) return null

  let bestIndex = -1
  let bestDist = Infinity
  for (let i = 0; i < candidates.length; i++) {
    const lab = hexToLab(candidates[i])
    if (lab === null) continue
    const d = deltaE(target, lab)
    if (d < bestDist) {
      bestDist = d
      bestIndex = i
    }
  }

  return bestIndex === -1 ? null : { index: bestIndex, distance: bestDist }
}
