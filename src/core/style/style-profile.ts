/**
 * @file Style profile matching and design system style analysis
 * @module core/style/style-profile
 * @category core
 */

export interface StyleProfile {
  spacingMultiplier: number
  radiusMultiplier: number
  typeScaleMultiplier: number
  densityMultiplier: number
  variantContrastBias: number
}

const DEFAULT_PROFILE: StyleProfile = {
  spacingMultiplier: 1,
  radiusMultiplier: 1,
  typeScaleMultiplier: 1,
  densityMultiplier: 1,
  variantContrastBias: 1,
}

const DESIGN_SYSTEM_PROFILES: Record<string, Partial<StyleProfile>> = {
  'adobe-spectrum': {
    spacingMultiplier: 1.08,
    radiusMultiplier: 1.12,
    typeScaleMultiplier: 1.03,
    densityMultiplier: 0.96,
    variantContrastBias: 1.05,
  },
  'carbon-design': {
    spacingMultiplier: 0.94,
    radiusMultiplier: 0.8,
    typeScaleMultiplier: 0.98,
    densityMultiplier: 0.9,
    variantContrastBias: 1.18,
  },
  'linear-design': {
    spacingMultiplier: 0.9,
    radiusMultiplier: 0.82,
    typeScaleMultiplier: 0.97,
    densityMultiplier: 0.86,
    variantContrastBias: 1.12,
  },
  'material-design-3': {
    spacingMultiplier: 1.04,
    radiusMultiplier: 1.2,
    typeScaleMultiplier: 1.02,
    densityMultiplier: 1,
    variantContrastBias: 1.04,
  },
}

const LEADER_PROFILES: Record<string, Partial<StyleProfile>> = {
  'Karri Saarinen': {
    spacingMultiplier: 0.95,
    radiusMultiplier: 0.88,
    densityMultiplier: 0.9,
    variantContrastBias: 1.06,
  },
  'Dieter Rams': {
    spacingMultiplier: 0.96,
    radiusMultiplier: 0.86,
    typeScaleMultiplier: 0.97,
    densityMultiplier: 0.93,
    variantContrastBias: 1.14,
  },
  'Massimo Vignelli': {
    spacingMultiplier: 0.98,
    radiusMultiplier: 0.84,
    typeScaleMultiplier: 1.05,
    densityMultiplier: 0.92,
    variantContrastBias: 1.1,
  },
}

function mergeProfile(base: StyleProfile, patch?: Partial<StyleProfile>): StyleProfile {
  if (!patch) return base
  return {
    spacingMultiplier: base.spacingMultiplier * (patch.spacingMultiplier ?? 1),
    radiusMultiplier: base.radiusMultiplier * (patch.radiusMultiplier ?? 1),
    typeScaleMultiplier: base.typeScaleMultiplier * (patch.typeScaleMultiplier ?? 1),
    densityMultiplier: base.densityMultiplier * (patch.densityMultiplier ?? 1),
    variantContrastBias: base.variantContrastBias * (patch.variantContrastBias ?? 1),
  }
}

function clampProfile(profile: StyleProfile): StyleProfile {
  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
  return {
    spacingMultiplier: clamp(profile.spacingMultiplier, 0.75, 1.35),
    radiusMultiplier: clamp(profile.radiusMultiplier, 0.6, 1.4),
    typeScaleMultiplier: clamp(profile.typeScaleMultiplier, 0.9, 1.2),
    densityMultiplier: clamp(profile.densityMultiplier, 0.75, 1.2),
    variantContrastBias: clamp(profile.variantContrastBias, 0.9, 1.35),
  }
}

export function resolveStyleProfile(
  designSystemId: string | null | undefined,
  leaderName: string | null | undefined,
): StyleProfile {
  const bySystem = mergeProfile(DEFAULT_PROFILE, designSystemId ? DESIGN_SYSTEM_PROFILES[designSystemId] : undefined)
  const withLeader = mergeProfile(bySystem, leaderName ? LEADER_PROFILES[leaderName] : undefined)
  return clampProfile(withLeader)
}

