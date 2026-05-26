/**
 * @file Predefined font family presets for typography selection
 * @module data/font-presets
 * @category data
 */

import type { TypographySelection } from '../types/wizard'
import type { AvailableFigmaFont } from '../types/figma-fonts'
import { FONT_CATALOG } from './font-catalog'

/* ── Types ─────────────────────────────────────────── */

export interface FontPreset {
  key: string
  label: string
  typography: Partial<TypographySelection>
}

export interface FontEntry {
  name: string
  weights: number[]
  italic: boolean
  variable: boolean
  brand?: boolean
  local?: boolean
}

/* ── Font classification ───────────────────────────── */

const MONO_PATTERN = /mono|code|courier|console|terminal/i

const fonts = FONT_CATALOG as FontEntry[]

const brandNonMono = fonts.filter(f => f.brand && !MONO_PATTERN.test(f.name)).map(f => f.name)
const brandMono    = fonts.filter(f => f.brand && MONO_PATTERN.test(f.name)).map(f => f.name)
const otherNonMono = fonts.filter(f => !f.brand && !MONO_PATTERN.test(f.name)).map(f => f.name)
const otherMono    = fonts.filter(f => !f.brand && MONO_PATTERN.test(f.name)).map(f => f.name)
const fontMetaByName = new Map(fonts.map((font) => [font.name.toLowerCase(), font]))

/** Brand fonts (Avenir, Warbler) — shown in separate optgroup */
export const BRAND_HEADING_FONTS = brandNonMono
export const BRAND_BODY_FONTS    = brandNonMono
export const BRAND_MONO_FONTS    = brandMono

/** All non-brand fonts for each category */
export const OTHER_HEADING_FONTS = otherNonMono
export const OTHER_BODY_FONTS    = otherNonMono
export const OTHER_MONO_FONTS    = otherMono

/** Flat lists (brand first, then rest) — backwards compatible */
export const HEADING_FONTS = [...brandNonMono, ...otherNonMono]
export const BODY_FONTS    = [...brandNonMono, ...otherNonMono]
export const MONO_FONTS    = [...brandMono, ...otherMono]

/** Local fonts that need @font-face instead of Google Fonts */
export const LOCAL_FONTS = new Set(
  fonts.filter(f => f.local).map(f => f.name)
)

export interface FontGroups {
  brandHeadingFonts: string[]
  brandBodyFonts: string[]
  brandMonoFonts: string[]
  otherHeadingFonts: string[]
  otherBodyFonts: string[]
  otherMonoFonts: string[]
}

export function buildFontGroups(availableFonts?: AvailableFigmaFont[]): FontGroups {
  if (!availableFonts || availableFonts.length === 0) {
    return {
      brandHeadingFonts: BRAND_HEADING_FONTS,
      brandBodyFonts: BRAND_BODY_FONTS,
      brandMonoFonts: BRAND_MONO_FONTS,
      otherHeadingFonts: OTHER_HEADING_FONTS,
      otherBodyFonts: OTHER_BODY_FONTS,
      otherMonoFonts: OTHER_MONO_FONTS,
    }
  }

  const groups: FontGroups = {
    brandHeadingFonts: [],
    brandBodyFonts: [],
    brandMonoFonts: [],
    otherHeadingFonts: [],
    otherBodyFonts: [],
    otherMonoFonts: [],
  }

  for (const font of availableFonts) {
    const meta = fontMetaByName.get(font.family.toLowerCase())
    const isMono = meta ? MONO_PATTERN.test(meta.name) : MONO_PATTERN.test(font.family)
    const isBrand = meta?.brand === true

    if (isMono) {
      if (isBrand) {
        groups.brandMonoFonts.push(font.family)
      } else {
        groups.otherMonoFonts.push(font.family)
      }
      continue
    }

    if (isBrand) {
      groups.brandHeadingFonts.push(font.family)
      groups.brandBodyFonts.push(font.family)
    } else {
      groups.otherHeadingFonts.push(font.family)
      groups.otherBodyFonts.push(font.family)
    }
  }

  return groups
}

/* ── Presets ────────────────────────────────────────── */

export const FONT_PRESETS: FontPreset[] = [
  { key: "kraftreich", label: "Kraftreich", typography: { headingFont: "Warbler Deck", bodyFont: "Avenir", monoFont: "JetBrains Mono" } },
  { key: "inter_system", label: "Inter System", typography: { headingFont: "Inter", bodyFont: "Inter", monoFont: "JetBrains Mono" } },
  { key: "editorial_serif", label: "Editorial Serif", typography: { headingFont: "Cormorant Garamond", bodyFont: "Source Sans 3", monoFont: "JetBrains Mono" } },
  { key: "geometric_modern", label: "Geometric Modern", typography: { headingFont: "Plus Jakarta Sans", bodyFont: "DM Sans", monoFont: "Fira Code" } },
  { key: "humanist_warm", label: "Humanist Warm", typography: { headingFont: "Nunito", bodyFont: "Lato", monoFont: "Source Code Pro" } },
  { key: "grotesk_minimal", label: "Grotesk Minimal", typography: { headingFont: "Space Grotesk", bodyFont: "Inter", monoFont: "Space Mono" } },
  { key: "display_bold", label: "Display Bold", typography: { headingFont: "Sora", bodyFont: "Inter", monoFont: "JetBrains Mono" } },
]
