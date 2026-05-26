/**
 * @file Color conversion and manipulation utilities (HSL, hex, contrast)
 * @module core/theming/color-utils
 * @category core
 */

import type { ColorShade } from '../../types/tokens'
import type { ColorTone, ColorHarmony, CoreColors, ComplementaryColors } from '../../types/wizard'

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2

  if (max === min) return { h: 0, s: 0, l: l * 100 }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

  let h = 0
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
  else if (max === g) h = ((b - r) / d + 2) / 6
  else h = ((r - g) / d + 4) / 6

  return { h: h * 360, s: s * 100, l: l * 100 }
}

export function hslToHex(h: number, s: number, l: number): string {
  const sN = s / 100
  const lN = l / 100

  const c = (1 - Math.abs(2 * lN - 1)) * sN
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = lN - c / 2

  let r = 0, g = 0, b = 0
  if (h < 60) { r = c; g = x; b = 0 }
  else if (h < 120) { r = x; g = c; b = 0 }
  else if (h < 180) { r = 0; g = c; b = x }
  else if (h < 240) { r = 0; g = x; b = c }
  else if (h < 300) { r = x; g = 0; b = c }
  else { r = c; g = 0; b = x }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

export function generateShades(baseHex: string): ColorShade[] {
  const { h, s, l } = hexToHsl(baseHex)

  const shadeLevels = [
    { shade: 50,  lightness: l + (100 - l) * 0.90 },
    { shade: 100, lightness: l + (100 - l) * 0.78 },
    { shade: 200, lightness: l + (100 - l) * 0.60 },
    { shade: 300, lightness: l + (100 - l) * 0.40 },
    { shade: 400, lightness: l + (100 - l) * 0.20 },
    { shade: 500, lightness: l },
    { shade: 600, lightness: l * 0.82 },
    { shade: 700, lightness: l * 0.64 },
    { shade: 800, lightness: l * 0.46 },
    { shade: 900, lightness: l * 0.28 },
  ]

  return shadeLevels.map(({ shade, lightness }) => ({
    shade,
    hex: hslToHex(h, s, Math.min(100, Math.max(0, lightness))),
  }))
}

function relativeLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255

  const toLinear = (c: number) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1)
  const l2 = relativeLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function meetsContrastMinimum(fg: string, bg: string, level: 'AA' | 'AAA' = 'AA'): boolean {
  const ratio = getContrastRatio(fg, bg)
  return level === 'AAA' ? ratio >= 7 : ratio >= 4.5
}

export function computeForegroundForBackground(bgHex: string): string {
  const lum = relativeLuminance(bgHex)
  return lum > 0.179 ? '#000000' : '#FFFFFF'
}

// --- Color Harmony generation ---

function wrapHue(h: number): number {
  return ((h % 360) + 360) % 360
}

export interface HarmonyResult {
  colors: string[]
  angles: number[]
}

export function generateHarmonyColors(baseHex: string, harmony: ColorHarmony): HarmonyResult {
  const { h, s, l } = hexToHsl(baseHex)

  switch (harmony) {
    case 'analogous':
      return {
        colors: [
          baseHex,
          hslToHex(wrapHue(h - 30), s, l),
          hslToHex(wrapHue(h + 30), s, l),
          hslToHex(wrapHue(h - 15), s * 0.85, l + 5),
          hslToHex(wrapHue(h + 15), s * 0.85, l + 5),
        ],
        angles: [h, wrapHue(h - 30), wrapHue(h + 30), wrapHue(h - 15), wrapHue(h + 15)],
      }

    case 'monochromatic':
      return {
        colors: [
          baseHex,
          hslToHex(h, s, Math.min(95, l + 25)),
          hslToHex(h, s, Math.max(10, l - 20)),
          hslToHex(h, s * 0.6, l + 10),
          hslToHex(h, s * 0.4, l + 20),
        ],
        angles: [h, h, h, h, h],
      }

    case 'triad':
      return {
        colors: [
          baseHex,
          hslToHex(wrapHue(h + 120), s, l),
          hslToHex(wrapHue(h + 240), s, l),
        ],
        angles: [h, wrapHue(h + 120), wrapHue(h + 240)],
      }

    case 'complementary':
      return {
        colors: [
          baseHex,
          hslToHex(wrapHue(h + 180), s, l),
          hslToHex(h, s * 0.7, Math.min(90, l + 15)),
          hslToHex(wrapHue(h + 180), s * 0.7, Math.min(90, l + 15)),
        ],
        angles: [h, wrapHue(h + 180), h, wrapHue(h + 180)],
      }

    case 'split-complementary':
      return {
        colors: [
          baseHex,
          hslToHex(wrapHue(h + 150), s, l),
          hslToHex(wrapHue(h + 210), s, l),
        ],
        angles: [h, wrapHue(h + 150), wrapHue(h + 210)],
      }

    case 'square':
      return {
        colors: [
          baseHex,
          hslToHex(wrapHue(h + 90), s, l),
          hslToHex(wrapHue(h + 180), s, l),
          hslToHex(wrapHue(h + 270), s, l),
        ],
        angles: [h, wrapHue(h + 90), wrapHue(h + 180), wrapHue(h + 270)],
      }

    case 'compound':
      return {
        colors: [
          baseHex,
          hslToHex(wrapHue(h + 30), s, l),
          hslToHex(wrapHue(h + 180), s, l),
          hslToHex(wrapHue(h + 210), s, l),
        ],
        angles: [h, wrapHue(h + 30), wrapHue(h + 180), wrapHue(h + 210)],
      }

    case 'custom':
    default:
      return { colors: [baseHex], angles: [h] }
  }
}

export function generateAutoAccent(primaryHex: string, secondaryHex: string): string {
  const { h: pH, s: pS, l: pL } = hexToHsl(primaryHex)
  const { h: sH } = hexToHsl(secondaryHex)
  const midHue = wrapHue((pH + sH) / 2 + 150)
  return hslToHex(midHue, Math.min(90, pS * 1.1), Math.min(65, pL + 5))
}

export function harmonyToCoreColors(baseHex: string, harmony: ColorHarmony): CoreColors {
  const { colors } = generateHarmonyColors(baseHex, harmony)
  return {
    primary: colors[0],
    secondary: colors[1] ?? colors[0],
    accent: colors[2] ?? colors[1] ?? colors[0],
  }
}

// --- Tone-based color generation ---

interface ToneModifier {
  saturationScale: number
  lightnessShift: number
  semanticSaturation: number
  bgLightness: number
  fgLightness: number
  borderLightness: number
}

const TONE_MODIFIERS: Record<ColorTone, ToneModifier> = {
  kraftreich: {
    saturationScale: 0.15,
    lightnessShift: 0,
    semanticSaturation: 45,
    bgLightness: 8,
    fgLightness: 98,
    borderLightness: 18,
  },
  matte: {
    saturationScale: 0.45,
    lightnessShift: 8,
    semanticSaturation: 40,
    bgLightness: 98,
    fgLightness: 12,

    borderLightness: 88,
  },
  vibrant: {
    saturationScale: 1.0,
    lightnessShift: 0,
    semanticSaturation: 75,
    bgLightness: 100,
    fgLightness: 8,

    borderLightness: 90,
  },
  pastel: {
    saturationScale: 0.55,
    lightnessShift: 20,
    semanticSaturation: 50,
    bgLightness: 99,
    fgLightness: 18,

    borderLightness: 90,
  },
  neon: {
    saturationScale: 1.2,
    lightnessShift: -5,
    semanticSaturation: 90,
    bgLightness: 4,
    fgLightness: 96,

    borderLightness: 20,
  },
  earth: {
    saturationScale: 0.50,
    lightnessShift: 5,
    semanticSaturation: 45,
    bgLightness: 97,
    fgLightness: 15,

    borderLightness: 85,
  },
  monochrome: {
    saturationScale: 0.08,
    lightnessShift: 0,
    semanticSaturation: 55,
    bgLightness: 100,
    fgLightness: 8,

    borderLightness: 88,
  },
}

const SEMANTIC_BASE_HUES = {
  error: 0,
  warning: 40,
  success: 145,
  info: 210,
}

function applyTone(hex: string, tone: ToneModifier): string {
  const { h, s, l } = hexToHsl(hex)
  const newS = Math.min(100, Math.max(0, s * tone.saturationScale))
  const newL = Math.min(100, Math.max(0, l + tone.lightnessShift))
  return hslToHex(h, newS, newL)
}

export function generateComplementaryColors(
  core: CoreColors,
  tone: ColorTone
): ComplementaryColors {
  const mod = TONE_MODIFIERS[tone]
  const { h: primaryHue } = hexToHsl(core.primary)

  const bgH = primaryHue
  const bgS = tone === 'neon' ? 15 : (tone === 'monochrome' ? 0 : 3)

  const bgHex = hslToHex(bgH, bgS, mod.bgLightness)
  const borderHex = hslToHex(bgH, bgS + 2, mod.borderLightness)

  return {
    background: bgHex,
    foreground: hslToHex(bgH, bgS + 2, mod.fgLightness),
    surface: bgHex,
    border: borderHex,
    error: hslToHex(SEMANTIC_BASE_HUES.error, mod.semanticSaturation, tone === 'neon' ? 55 : 52),
    warning: hslToHex(SEMANTIC_BASE_HUES.warning, mod.semanticSaturation, tone === 'neon' ? 55 : 52),
    success: hslToHex(SEMANTIC_BASE_HUES.success, mod.semanticSaturation, tone === 'neon' ? 50 : 45),
    info: hslToHex(SEMANTIC_BASE_HUES.info, mod.semanticSaturation, tone === 'neon' ? 55 : 50),
  }
}

export function applyToneToCore(core: CoreColors, tone: ColorTone): CoreColors {
  const mod = TONE_MODIFIERS[tone]
  return {
    primary: applyTone(core.primary, mod),
    secondary: applyTone(core.secondary, mod),
    accent: applyTone(core.accent, mod),
  }
}

// --- HSV conversions (shared by color pickers) ---

export function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  let r = 0, g = 0, b = 0
  if (h < 60) { r = c; g = x }
  else if (h < 120) { r = x; g = c }
  else if (h < 180) { g = c; b = x }
  else if (h < 240) { g = x; b = c }
  else if (h < 300) { r = x; b = c }
  else { r = c; b = x }
  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60
    else if (max === g) h = ((b - r) / d + 2) * 60
    else h = ((r - g) / d + 4) * 60
  }
  const s = max === 0 ? 0 : d / max
  return { h, s, v: max }
}
