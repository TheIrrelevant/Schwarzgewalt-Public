/**
 * @file System token builder converting wizard state into ~200 design tokens
 * @module core/tokens/system-token-builder
 * @category core
 *
 * System Token Builder - Layer 1
 *
 * Converts WizardState selections into ~200 system tokens across 12 categories.
 * Each scale includes base boundary tokens ({category}-none / {category}-full).
 * Pure deterministic TypeScript - no AI needed.
 *
 * Agnostic design - no M3 surface hierarchy, container colors, or on-colors.
 * Contrast text calculation is delegated to component token builder (Layer 2).
 */

import type { WizardState } from '../../types/wizard'
import type { AvailableFigmaFont } from '../../types/figma-fonts'
import type {
  SystemTokens,
  SystemColorTokens,
  SystemTypographyTokens,
  SystemSpacingTokens,
  SystemShapeTokens,
  SystemElevationTokens,
  SystemSizingTokens,
  SystemBorderWidthTokens,
  SystemOpacityTokens,
  SystemIconTokens,
  SystemA11yTokens,
  SystemGridTokens,
  SystemWidthTokens,
  ColorShadeScale,
} from '../../types/system-tokens'
import { generateShades } from '../theming/color-utils'
import { SCALE_FACTORS } from './scale-presets'
import { nearestWeight, getAvailableWeights, hasItalic, isVariableFont } from './font-lookup'
import { resolveStyleProfile } from '../style/style-profile'

// Entry Point

export function buildSystemTokens(state: WizardState): SystemTokens {
  const { colors, typography, spacing } = state
  const profile = resolveStyleProfile(state.selectedDesignSystem, state.selectedLeader)

  return {
    color: buildColorTokens(colors),
    typography: buildTypographyTokens(typography, profile.typeScaleMultiplier, state.figmaAvailableFonts),
    spacing: buildSpacingTokens(spacing.baseUnit, profile.spacingMultiplier),
    shape: buildShapeTokens(spacing, profile.radiusMultiplier),
    elevation: buildElevationTokens(),
    sizing: buildSizingTokens(spacing.baseUnit, profile.spacingMultiplier),
    borderWidth: buildBorderWidthTokens(),
    opacity: buildOpacityTokens(),
    icon: buildIconTokens(),
    a11y: buildA11yTokens(colors.primary, colors.foreground, spacing.baseUnit),
    grid: buildGridTokens(spacing.baseUnit),
    width: buildWidthTokens(),
  }
}

// 1. COLOR (~110 tokens)

function shadeArrayToRecord(baseHex: string): Record<number, string> {
  const shades = generateShades(baseHex)
  const record: Record<number, string> = {}
  for (const s of shades) {
    record[s.shade] = s.hex
  }
  return record
}

function makeShadeScale(name: string, baseHex: string): ColorShadeScale {
  return { name, base: baseHex, shades: shadeArrayToRecord(baseHex) }
}


interface ColorInputs {
  primary: string
  secondary: string
  accent: string
  background: string
  foreground: string
  surface: string
  border: string
  error: string
  warning: string
  success: string
  info: string
}

function buildColorTokens(colors: ColorInputs): SystemColorTokens {
  // Core shade scales
  const primaryScale = makeShadeScale("primary", colors.primary)
  const secondaryScale = makeShadeScale("secondary", colors.secondary)
  const accentScale = makeShadeScale("accent", colors.accent)

  // Semantic shade scales
  const errorScale = makeShadeScale("error", colors.error)
  const warningScale = makeShadeScale("warning", colors.warning)
  const successScale = makeShadeScale("success", colors.success)
  const infoScale = makeShadeScale("info", colors.info)

  // Neutral shade scale (background-derived)
  const bgScale = makeShadeScale("neutral", colors.background)

  // Outline: user's border color, nothing more
  const outlineColors: Record<string, string> = {
    "outline": colors.border,
  }

  // Utility: raw user values + constants
  const utilityColors: Record<string, string> = {
    "background": colors.background,
    "foreground": colors.foreground,
    "surface": colors.surface,
    "scrim": "#000000CC",
    "color-dark": "#000000",
    "color-light": "#FFFFFF",
    "transparent": "#00000000",
  }

  return {
    coreScales: [primaryScale, secondaryScale, accentScale],
    semanticScales: [errorScale, warningScale, successScale, infoScale],
    neutralScales: [bgScale],
    outlineColors,
    utilityColors,
  }
}

// 2. TYPOGRAPHY (~25 tokens)

interface TypoInputs {
  headingFont: string
  bodyFont: string
  monoFont: string
  scalePreset: string
}

function buildTypographyTokens(
  typo: TypoInputs,
  typeScaleMultiplier = 1,
  liveFonts?: AvailableFigmaFont[],
): SystemTypographyTokens {
  const factor = (SCALE_FACTORS[typo.scalePreset] ?? 1.0) * typeScaleMultiplier

  // Base sizes: intended scale (already validated in revisions)
  const BASE_FONT_SIZES: [string, number][] = [
    ["font-size-xs", 12],
    ["font-size-sm", 14],
    ["font-size-md", 16],
    ["font-size-lg", 18],
    ["font-size-xl", 20],
    ["font-size-2xl", 24],
    ["font-size-3xl", 36],
  ]

  // Apply factor with monotonic guarantee (minimum 2px step between sizes)
  const sizes: Record<string, number> = {}
  let prev = 0
  for (const [key, base] of BASE_FONT_SIZES) {
    let val = Math.max(12, Math.round(base * factor))
    // Ensure minimum 2px step to prevent collapse at small factors
    if (val <= prev + 1) val = prev + 2
    sizes[key] = val
    prev = val
  }

  // Resolve weights from the live Figma registry whenever available.
  const headingW = getAvailableWeights(typo.headingFont, liveFonts)
  const bodyW    = getAvailableWeights(typo.bodyFont, liveFonts)
  const monoW    = getAvailableWeights(typo.monoFont, liveFonts)

  // Standard semantic weight map resolved via body font
  const weights: Record<string, number> = {
    "font-weight-light": nearestWeight(300, bodyW),
    "font-weight-regular": nearestWeight(400, bodyW),
    "font-weight-medium": nearestWeight(500, bodyW),
    "font-weight-semibold": nearestWeight(600, bodyW),
    "font-weight-bold": nearestWeight(700, bodyW),
    // Per-role heading weights
    "font-weight-heading-regular": nearestWeight(400, headingW),
    "font-weight-heading-semibold": nearestWeight(600, headingW),
    "font-weight-heading-bold": nearestWeight(700, headingW),
    // Per-role mono weights
    "font-weight-mono-regular": nearestWeight(400, monoW),
    "font-weight-mono-bold": nearestWeight(700, monoW),
  }

  // Non-standard weights from brand fonts: add exact weight tokens only if
  // the value isn't already covered by a semantic token above.
  // e.g. Avenir Book (350), Avenir Heavy (850), Avenir Black (900)
  const WEIGHT_NAMES: Record<number, string> = {
    100: "thin", 200: "extralight", 300: "light",
    350: "book", 400: "regular", 500: "medium",
    600: "semibold", 700: "bold", 800: "extrabold",
    850: "heavy", 900: "black",
  }

  // Collect all unique weights across selected fonts and skip existing values
  // claimed by a semantic token above (prevents duplicates like book=350
  // when font-weight-medium already resolves to 350)
  const seenValues = new Set(Object.values(weights))
  const allWeights = [...new Set([...bodyW, ...headingW, ...monoW])].sort((a, b) => a - b)
  for (const w of allWeights) {
    if (seenValues.has(w)) continue
    const name = WEIGHT_NAMES[w] ?? String(w)
    weights[`font-weight-${name}`] = w
    seenValues.add(w)
  }

  return {
    families: {
      "font-heading": typo.headingFont,
      "font-body": typo.bodyFont,
      "font-mono": typo.monoFont,
      // Font metadata for downstream steps
      "font-heading-italic": hasItalic(typo.headingFont, liveFonts) ? "true" : "false",
      "font-body-italic": hasItalic(typo.bodyFont, liveFonts) ? "true" : "false",
      "font-heading-variable": isVariableFont(typo.headingFont) ? "true" : "false",
      "font-body-variable": isVariableFont(typo.bodyFont) ? "true" : "false",
    },
    sizes,
    weights,
    lineHeights: {
      "line-height-tight": 1.1,
      "line-height-normal": 1.5,
      "line-height-relaxed": 1.75,
    },
    letterSpacings: {
      "letter-spacing-tight": Math.round((-0.04 * factor) * 1000) / 1000,
      "letter-spacing-normal": 0,
      "letter-spacing-wide": Math.round((0.12 * factor) * 1000) / 1000,
    },
  }
}

// 3. SPACING (12 tokens)

function buildSpacingTokens(baseUnit: number, spacingMultiplier = 1): SystemSpacingTokens {
  // Grid-aware spacing snaps to baseUnit (4 or 8) multiples
  const snap = baseUnit === 4 ? 4 : 8
  const BASE_SCALE = [4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64]
  const scale: Record<string, number> = {}
  scale['space-none'] = 0
  let prev = 0
  for (let i = 0; i < BASE_SCALE.length; i++) {
    const raw = BASE_SCALE[i] * (baseUnit / 8) * spacingMultiplier
    let val = Math.round(raw / snap) * snap
    if (val < snap) val = snap
    if (val <= prev) val = prev + snap
    scale[`space-${i + 1}`] = val
    prev = val
  }
  const fullRaw = 80 * (baseUnit / 8) * spacingMultiplier
  let fullVal = Math.round(fullRaw / snap) * snap
  if (fullVal <= prev) fullVal = prev + snap
  scale['space-full'] = fullVal
  return { scale }
}

// 4. SHAPE / RADIUS (7 tokens)

interface SpacingInputs {
  baseUnit: number
  radiusNone: number
  radiusSm: number
  radiusMd: number
  radiusLg: number
  radiusXl: number
  radiusPill: number
}

function buildShapeTokens(spacing: SpacingInputs, radiusMultiplier = 1): SystemShapeTokens {
  // Snap to even numbers to avoid subpixel rendering issues
  const rm = (value: number): number => Math.round((value * radiusMultiplier) / 2) * 2
  return {
    corners: {
      "corner-none": spacing.radiusNone,
      "corner-xs": Math.max(2, rm(spacing.radiusSm) / 2),
      "corner-sm": Math.max(2, rm(spacing.radiusSm)),
      "corner-md": Math.max(4, rm(spacing.radiusMd)),
      "corner-lg": Math.max(6, rm(spacing.radiusLg)),
      "corner-xl": Math.max(8, rm(spacing.radiusXl)),
      "corner-full": spacing.radiusPill,
    },
  }
}

// 5. ELEVATION (6 tokens - W3C DTCG shadow composite)

function buildElevationTokens(): SystemElevationTokens {
  return {
    levels: {
      "elevation-0": { offsetX: 0, offsetY: 0, blur: 0, spread: 0, color: "#00000000" },
      "elevation-1": { offsetX: 0, offsetY: 2, blur: 4, spread: 0, color: "#0000001A" },
      "elevation-2": { offsetX: 0, offsetY: 4, blur: 8, spread: 0, color: "#00000033" },
      "elevation-3": { offsetX: 0, offsetY: 6, blur: 12, spread: 0, color: "#0000004D" },
      "elevation-4": { offsetX: 0, offsetY: 8, blur: 24, spread: 0, color: "#00000066" },
      "elevation-5": { offsetX: 0, offsetY: 12, blur: 32, spread: 0, color: "#00000080" },
    },
  }
}

// 6. SIZING (7 tokens)

function buildSizingTokens(baseUnit: number, spacingMultiplier = 1): SystemSizingTokens {
  // Component heights: grid-aware
  const snap = baseUnit === 4 ? 4 : 8
  const BASE_SIZES = [24, 32, 40, 48, 56, 64, 72]
  const keys = ['size-xs', 'size-sm', 'size-md', 'size-lg', 'size-xl', 'size-2xl', 'size-3xl']
  const scale: Record<string, number> = {}
  let prev = 0
  for (let i = 0; i < keys.length; i++) {
    const raw = BASE_SIZES[i] * (baseUnit / 8) * spacingMultiplier
    let val = Math.round(raw / snap) * snap
    if (val < 24) val = 24
    if (val <= prev) val = prev + snap
    scale[keys[i]] = val
    prev = val
  }

  // Image placeholders: larger scale for hero/testimonial/banner imagery,
  // independent of the component-height scale above.
  const IMAGE_BASE_SIZES = [80, 96, 128, 160]
  const imageKeys = ['image-sm', 'image-md', 'image-lg', 'image-xl']
  const image: Record<string, number> = {}
  let prevImage = 0
  for (let i = 0; i < imageKeys.length; i++) {
    const raw = IMAGE_BASE_SIZES[i] * (baseUnit / 8) * spacingMultiplier
    let val = Math.round(raw / snap) * snap
    if (val < 64) val = 64
    if (val <= prevImage) val = prevImage + snap
    image[imageKeys[i]] = val
    prevImage = val
  }

  return { scale, image }
}

// 9. BORDER WIDTH (4 tokens)

function buildBorderWidthTokens(): SystemBorderWidthTokens {
  return {
    scale: {
      "border-width-none": 0,
      "border-width-thin": 1,
      "border-width-medium": 1.5,
      "border-width-thick": 2,
      "border-width-full": 3,
    },
  }
}

// 10. OPACITY (11 tokens)

function buildOpacityTokens(): SystemOpacityTokens {
  return {
    scale: {
      "opacity-0": 0,
      "opacity-10": 10,
      "opacity-20": 20,
      "opacity-30": 30,
      "opacity-40": 40,
      "opacity-50": 50,
      "opacity-60": 60,
      "opacity-70": 70,
      "opacity-80": 80,
      "opacity-90": 90,
      "opacity-100": 100,
    },
  }
}

// 9. ICON (8 tokens)

function buildIconTokens(): SystemIconTokens {
  return {
    sizes: {
      "icon-xs": 12,
      "icon-sm": 16,
      "icon-md": 20,
      "icon-lg": 24,
      "icon-xl": 32,
    },
    strokes: {
      "icon-stroke-thin": 1,
      "icon-stroke-medium": 1.5,
      "icon-stroke-bold": 2,
    },
  }
}

// 13. ACCESSIBILITY (4 tokens)

function buildA11yTokens(primaryColor: string, _foregroundColor: string, baseUnit: number): SystemA11yTokens {
  const ringWidth = Math.max(2, Math.round(baseUnit / 4) * 2)
  const ringOffset = Math.max(2, Math.round(baseUnit / 4) * 2)
  const ringColor = primaryColor
  return {
    values: {
      "focus-ring-width": ringWidth,
      "focus-ring-offset": ringOffset,
      "focus-ring-color": ringColor,
      "contrast-min-text": 4.5,
    },
  }
}

// 14. GRID / LAYOUT (11 tokens)

function buildGridTokens(_baseUnit: number): SystemGridTokens {
  return {
    breakpoints: {
      "breakpoint-xs": 0,
      "breakpoint-sm": 640,
      "breakpoint-md": 768,
      "breakpoint-lg": 1024,
      "breakpoint-xl": 1280,
    },
    containers: {
      "container-sm": 640,
      "container-md": 768,
      "container-lg": 1024,
      "container-xl": 1280,
    },
    devices: {
      "device-mobile": 375,
      "device-tablet": 768,
      "device-desktop": 1440,
      "device-wide": 1920,
    },
    grid: {
      "grid-columns": 12,
      "grid-gutter": 24, // 8pt grid: 3 x 8
      "grid-margin": 16, // 8pt grid: 2 x 8
    },
  }
}

// 15. WIDTH (3 tokens)

function buildWidthTokens(): SystemWidthTokens {
  return {
    scale: {
      "width-none": 0,
      "width-full": 8,
    },
  }
}
