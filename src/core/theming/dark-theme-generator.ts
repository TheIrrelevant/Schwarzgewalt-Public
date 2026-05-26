/**
 * @file Dark theme color generation from base palette
 * @module core/theming/dark-theme-generator
 * @category core
 *
 * Dark Theme Generator
 *
 * Derives a dark-mode ColorSelection from a light-mode ColorSelection.
 * Core colors (primary/secondary/accent) stay unchanged — shade scales
 * are absolute and theme-agnostic. Only surface/semantic colors invert.
 *
 * The output feeds into buildSystemTokens() which generates shade scales
 * and utility tokens from these base colors.
 */

import type { ColorSelection } from '../../types/wizard'
import { hexToHsl, hslToHex } from './color-utils'

/**
 * Generate dark-mode colors from a light-mode ColorSelection.
 *
 * Strategy:
 * - Background: primary-hue tinted dark (~L:10)
 * - Foreground: near-white with subtle primary hue tint
 * - Muted: elevated dark surface (bg + 5L)
 * - Border: visible dark divider (bg + 14L)
 * - Semantic colors: lightness raised to ~60-65% for dark readability
 */
export function generateDarkColors(light: ColorSelection): ColorSelection {
  const { h: primaryH, s: primaryS } = hexToHsl(light.primary)

  // Dark background: primary hue at very low lightness, subtle saturation
  const darkBgS = Math.min(primaryS * 0.12, 8)
  const darkBgL = 10
  const darkBg = hslToHex(primaryH, darkBgS, darkBgL)

  // Foreground: near-white, slight primary hue tint
  const darkFg = hslToHex(primaryH, Math.min(primaryS * 0.06, 4), 94)

  // Border: clearly visible divider
  const darkBorder = hslToHex(primaryH, darkBgS + 2, darkBgL + 14)

  return {
    // Core colors — unchanged (shade scales are absolute)
    primary: light.primary,
    secondary: light.secondary,
    accent: light.accent,
    // Surfaces — inverted
    background: darkBg,
    foreground: darkFg,
    surface: darkBg,
    border: darkBorder,
    // Semantics — lightness raised for dark readability
    error: raiseLightness(light.error, 62),
    warning: raiseLightness(light.warning, 62),
    success: raiseLightness(light.success, 58),
    info: raiseLightness(light.info, 62),
  }
}

/** Raise a color's lightness to a target value for dark-background readability */
function raiseLightness(hex: string, targetL: number): string {
  const { h, s } = hexToHsl(hex)
  return hslToHex(h, Math.min(s, 80), targetL)
}
