/**
 * @file Generic token builder utilities for constructing token scales
 * @module core/tokens/token-builder
 * @category core
 */

import type { WizardState } from '../../types/wizard'
import type { DesignTokens, ColorTokenGroup, RadiusTokenEntry, SpacingTokenEntry } from '../../types/tokens'
import { generateShades } from '../theming/color-utils'
import { buildScale, SCALE_FACTORS } from './scale-presets'
import { resolveStyleProfile } from '../style/style-profile'

export function buildDesignTokens(state: WizardState): DesignTokens {
  const { colors, typography, spacing } = state
  const profile = resolveStyleProfile(state.selectedDesignSystem, state.selectedLeader)

  const colorGroups: ColorTokenGroup[] = [
    { name: "primary", base: colors.primary, shades: generateShades(colors.primary) },
    { name: "secondary", base: colors.secondary, shades: generateShades(colors.secondary) },
    { name: "accent", base: colors.accent, shades: generateShades(colors.accent) },
    { name: "error", base: colors.error, shades: generateShades(colors.error) },
    { name: "warning", base: colors.warning, shades: generateShades(colors.warning) },
    { name: "success", base: colors.success, shades: generateShades(colors.success) },
    { name: "info", base: colors.info, shades: generateShades(colors.info) },
  ]

  const semanticColors: Record<string, string> = {
    background: colors.background,
    foreground: colors.foreground,
    border: colors.border,
    "card": colors.background,
    "card-foreground": colors.foreground,
    "popover": colors.background,
    "popover-foreground": colors.foreground,
    "primary": colors.primary,
    "primary-foreground": "#FFFFFF",
    "secondary": colors.secondary,
    "secondary-foreground": "#FFFFFF",
    "accent": colors.accent,
    "accent-foreground": "#FFFFFF",
    "destructive": colors.error,
    "destructive-foreground": "#FFFFFF",
    "muted-foreground": colors.background,
    "input": colors.border,
    "ring": colors.primary,
  }

  const factor = (SCALE_FACTORS[typography.scalePreset] ?? 1.0) * profile.typeScaleMultiplier
  const typographyTokens = buildScale(
    typography.headingFont,
    typography.bodyFont,
    typography.monoFont,
    factor,
    state.figmaAvailableFonts,
  )

  const spacingTokens: SpacingTokenEntry[] = Array.from({ length: 12 }, (_, i) => ({
    name: `space-${i + 1}`,
    value: Math.round(spacing.baseUnit * (i + 1) * profile.spacingMultiplier),
  }))

  const radiusTokens: RadiusTokenEntry[] = [
    { name: "radius-none", value: spacing.radiusNone },
    { name: "radius-sm", value: Math.round(spacing.radiusSm * profile.radiusMultiplier) },
    { name: "radius-md", value: Math.round(spacing.radiusMd * profile.radiusMultiplier) },
    { name: "radius-lg", value: Math.round(spacing.radiusLg * profile.radiusMultiplier) },
    { name: "radius-xl", value: Math.round(spacing.radiusXl * profile.radiusMultiplier) },
    { name: "radius-pill", value: spacing.radiusPill },
  ]

  return {
    colors: colorGroups,
    semanticColors,
    typography: typographyTokens,
    spacing: spacingTokens,
    radius: radiusTokens,
    meta: {
      stylePreset: state.stylePreset ?? "custom",
      selectedDesignSystem: state.selectedDesignSystem,
      selectedLeader: state.selectedLeader,
      headingFont: typography.headingFont,
      bodyFont: typography.bodyFont,
      monoFont: typography.monoFont,
      scalePreset: typography.scalePreset,
      baseUnit: Math.round(spacing.baseUnit * profile.spacingMultiplier),
    },
  }
}
