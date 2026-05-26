/**
 * @file Predefined scale presets for spacing, typography, and sizing tokens
 * @module core/tokens/scale-presets
 * @category core
 */

import type { TypographyTokenEntry } from '../../types/tokens'
import type { AvailableFigmaFont } from '../../types/figma-fonts'
import { nearestWeight, getAvailableWeights } from './font-lookup'

export const SCALE_FACTORS: Record<string, number> = {
  compact: 0.85,
  default: 1.0,
  spacious: 1.15,
}

export function buildScale(
  headingFont: string,
  bodyFont: string,
  monoFont: string,
  factor: number,
  liveFonts?: AvailableFigmaFont[],
): TypographyTokenEntry[] {
  const s = (size: number) => Math.round(size * factor)

  // Resolve weights from the live Figma registry whenever a channel is connected.
  const headingW = getAvailableWeights(headingFont, liveFonts)
  const bodyW    = getAvailableWeights(bodyFont, liveFonts)
  const monoW    = getAvailableWeights(monoFont, liveFonts)

  const hw = (w: number) => nearestWeight(w, headingW)
  const bw = (w: number) => nearestWeight(w, bodyW)
  const mw = (w: number) => nearestWeight(w, monoW)

  return [
    // Headings
    { name: "heading-hero", fontFamily: headingFont, fontSize: s(60), fontWeight: hw(700), lineHeight: 1.1, letterSpacing: -0.02 },
    { name: "heading-xxl", fontFamily: headingFont, fontSize: s(48), fontWeight: hw(700), lineHeight: 1.15, letterSpacing: -0.02 },
    { name: "heading-xl", fontFamily: headingFont, fontSize: s(36), fontWeight: hw(700), lineHeight: 1.2, letterSpacing: -0.01 },
    { name: "heading-lg", fontFamily: headingFont, fontSize: s(30), fontWeight: hw(600), lineHeight: 1.25 },
    { name: "heading-md", fontFamily: headingFont, fontSize: s(24), fontWeight: hw(600), lineHeight: 1.3 },
    { name: "heading-sm", fontFamily: headingFont, fontSize: s(20), fontWeight: hw(600), lineHeight: 1.35 },
    { name: "heading-xs", fontFamily: headingFont, fontSize: s(18), fontWeight: hw(600), lineHeight: 1.4 },

    // Body
    { name: "body-lg", fontFamily: bodyFont, fontSize: s(18), fontWeight: bw(400), lineHeight: 1.6 },
    { name: "body-md", fontFamily: bodyFont, fontSize: s(16), fontWeight: bw(400), lineHeight: 1.6 },
    { name: "body-sm", fontFamily: bodyFont, fontSize: s(14), fontWeight: bw(400), lineHeight: 1.5 },
    { name: "body-xs", fontFamily: bodyFont, fontSize: s(12), fontWeight: bw(400), lineHeight: 1.5 },
    { name: "body-xxs", fontFamily: bodyFont, fontSize: s(11), fontWeight: bw(400), lineHeight: 1.4 },

    // UI
    { name: "ui-label", fontFamily: bodyFont, fontSize: s(14), fontWeight: bw(500), lineHeight: 1.2 },
    { name: "ui-label-sm", fontFamily: bodyFont, fontSize: s(12), fontWeight: bw(500), lineHeight: 1.2 },
    { name: "ui-button", fontFamily: bodyFont, fontSize: s(14), fontWeight: bw(600), lineHeight: 1.0, letterSpacing: 0.02, textTransform: "uppercase" },
    { name: "ui-button-sm", fontFamily: bodyFont, fontSize: s(12), fontWeight: bw(600), lineHeight: 1.0, letterSpacing: 0.02, textTransform: "uppercase" },
    { name: "ui-caption", fontFamily: bodyFont, fontSize: s(11), fontWeight: bw(400), lineHeight: 1.3 },
    { name: "ui-overline", fontFamily: bodyFont, fontSize: s(10), fontWeight: bw(600), lineHeight: 1.2, letterSpacing: 0.08, textTransform: "uppercase" },

    // Code
    { name: "code-lg", fontFamily: monoFont, fontSize: s(16), fontWeight: mw(400), lineHeight: 1.6 },
    { name: "code-md", fontFamily: monoFont, fontSize: s(14), fontWeight: mw(400), lineHeight: 1.6 },
    { name: "code-sm", fontFamily: monoFont, fontSize: s(12), fontWeight: mw(400), lineHeight: 1.5 },
  ]
}
