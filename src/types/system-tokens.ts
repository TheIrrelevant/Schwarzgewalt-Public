/**
 * @file System token types and flatten utility for token generation
 * @module types/system-tokens
 * @category type
 */

/**
 * System Tokens — Layer 1
 *
 * Always generated from wizard selections (Step 1-4).
 * 16 categories, ~270 tokens total.
 * Component tokens (Layer 2) reference these by key name.
 */

// --- Token value types ---

export type TokenValue = string | number | ShadowCompositeValue

/** Flat token map — every system token addressable by name */
export type SystemTokenMap = Record<string, TokenValue>

// --- Structured builder output (used internally) ---

export interface ColorShadeScale {
  name: string
  base: string
  shades: Record<number, string> // { 50: "#...", 100: "#...", ..., 900: "#..." }
}

export interface SystemColorTokens {
  /** Core shade scales: primary, secondary, accent */
  coreScales: ColorShadeScale[]
  /** Semantic shade scales: error, warning, success, info */
  semanticScales: ColorShadeScale[]
  /** Background/foreground shade scales */
  neutralScales: ColorShadeScale[]
  /** outline (user's border color) */
  outlineColors: Record<string, string>
  /** background, foreground, scrim, color-dark, color-light */
  utilityColors: Record<string, string>
}

export interface SystemTypographyTokens {
  /** font-heading, font-body, font-mono */
  families: Record<string, string>
  /** Font size scale: font-size-xs through font-size-3xl */
  sizes: Record<string, number>
  /** Font weight scale: font-weight-light through font-weight-bold */
  weights: Record<string, number>
  /** Line height scale: line-height-tight, normal, relaxed */
  lineHeights: Record<string, number>
  /** Letter spacing scale */
  letterSpacings: Record<string, number>
}

export interface SystemSpacingTokens {
  /** space-none, space-1 through space-11, space-full */
  scale: Record<string, number>
}

export interface SystemShapeTokens {
  /** corner-none through corner-full */
  corners: Record<string, number>
}

/** W3C DTCG shadow composite value */
export interface ShadowCompositeValue {
  offsetX: number
  offsetY: number
  blur: number
  spread: number
  color: string
}

export interface SystemElevationTokens {
  /** elevation-0 through elevation-5 (W3C DTCG shadow composite) */
  levels: Record<string, ShadowCompositeValue>
}

export interface SystemSizingTokens {
  /** size-xs through size-3xl (component heights in px) */
  scale: Record<string, number>
  /** image-sm through image-xl (placeholder image dimensions in px) */
  image: Record<string, number>
}

export interface SystemBorderWidthTokens {
  /** border-width-none through border-width-thick */
  scale: Record<string, number>
}

export interface SystemOpacityTokens {
  /** opacity-0 through opacity-100 */
  scale: Record<string, number>
}

export interface SystemIconTokens {
  /** icon-xs through icon-xl */
  sizes: Record<string, number>
  /** icon-stroke-thin, medium, bold */
  strokes: Record<string, number>
}

export interface SystemA11yTokens {
  /** focus-ring-width, focus-ring-offset, focus-ring-color, contrast-min-text */
  values: Record<string, TokenValue>
}

export interface SystemGridTokens {
  /** breakpoint-xs through breakpoint-xl */
  breakpoints: Record<string, number>
  /** container-sm through container-xl */
  containers: Record<string, number>
  /** device-mobile through device-wide */
  devices: Record<string, number>
  /** grid-columns, grid-gutter, grid-margin */
  grid: Record<string, number>
}

export interface SystemWidthTokens {
  /** width-none (0) through width-full (8) */
  scale: Record<string, number>
}

/** Full structured system tokens — used by builder */
export interface SystemTokens {
  color: SystemColorTokens
  typography: SystemTypographyTokens
  spacing: SystemSpacingTokens
  shape: SystemShapeTokens
  elevation: SystemElevationTokens
  sizing: SystemSizingTokens
  borderWidth: SystemBorderWidthTokens
  opacity: SystemOpacityTokens
  icon: SystemIconTokens
  a11y: SystemA11yTokens
  grid: SystemGridTokens
  width: SystemWidthTokens
}

/**
 * Flatten structured SystemTokens into a flat SystemTokenMap.
 * Component token specs use this flat map for lookups.
 */
export function flattenSystemTokens(tokens: SystemTokens): SystemTokenMap {
  const flat: SystemTokenMap = {}

  // Color — shade scales (no bare shorthand, use scale-500 for base)
  for (const scale of [...tokens.color.coreScales, ...tokens.color.semanticScales, ...tokens.color.neutralScales]) {
    for (const [shade, hex] of Object.entries(scale.shades)) {
      flat[`${scale.name}-${shade}`] = hex
    }
  }
  // Color — outline + utility
  Object.assign(flat, tokens.color.outlineColors)
  Object.assign(flat, tokens.color.utilityColors)

  // Typography
  Object.assign(flat, tokens.typography.families)
  Object.assign(flat, tokens.typography.sizes)
  Object.assign(flat, tokens.typography.weights)
  Object.assign(flat, tokens.typography.lineHeights)
  Object.assign(flat, tokens.typography.letterSpacings)

  // Spacing
  Object.assign(flat, tokens.spacing.scale)

  // Shape
  Object.assign(flat, tokens.shape.corners)

  // Elevation (W3C DTCG shadow composite — stored as objects)
  for (const [key, value] of Object.entries(tokens.elevation.levels)) {
    flat[key] = value
  }

  // Sizing
  Object.assign(flat, tokens.sizing.scale)
  Object.assign(flat, tokens.sizing.image)

  // Border width
  Object.assign(flat, tokens.borderWidth.scale)

  // Opacity
  Object.assign(flat, tokens.opacity.scale)

  // Icon
  Object.assign(flat, tokens.icon.sizes)
  Object.assign(flat, tokens.icon.strokes)

  // A11y
  Object.assign(flat, tokens.a11y.values)

  // Grid
  Object.assign(flat, tokens.grid.breakpoints)
  Object.assign(flat, tokens.grid.containers)
  Object.assign(flat, tokens.grid.devices)
  Object.assign(flat, tokens.grid.grid)

  // Width
  Object.assign(flat, tokens.width.scale)

  return flat
}
