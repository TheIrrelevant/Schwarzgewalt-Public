/**
 * @file Core token type definitions and token map interfaces
 * @module types/tokens
 * @category type
 */

export interface ColorShade {
  shade: number
  hex: string
}

export interface ColorTokenGroup {
  name: string
  base: string
  shades: ColorShade[]
}

export interface TypographyTokenEntry {
  name: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  lineHeight: number
  letterSpacing?: number
  textTransform?: string
}

export interface SpacingTokenEntry {
  name: string
  value: number
}

export interface RadiusTokenEntry {
  name: string
  value: number
}

export interface DesignTokens {
  colors: ColorTokenGroup[]
  semanticColors: Record<string, string>
  typography: TypographyTokenEntry[]
  spacing: SpacingTokenEntry[]
  radius: RadiusTokenEntry[]
  meta: {
    stylePreset: string
    selectedDesignSystem: string | null
    selectedLeader: string | null
    headingFont: string
    bodyFont: string
    monoFont: string
    scalePreset: string
    baseUnit: number
  }
}
