/**
 * @file Treatment style presets for component dressing
 * @module data/treatment-presets
 * @category data
 */

import type { TreatmentKey } from '../types/wizard'

export interface TreatmentPreset {
  key: TreatmentKey
  name: string
  description: string
  tier: 'core' | 'curated'
}

export const TREATMENT_PRESETS: TreatmentPreset[] = [
  {
    key: 'flat',
    name: 'Flat',
    description: 'Zero depth. Solid fills, crisp edges, no effects. Tokens do the talking.',
    tier: 'core',
  },
  {
    key: 'soft',
    name: 'Soft',
    description: 'Gentle elevation with a single subtle shadow. Polished and modern.',
    tier: 'core',
  },
  {
    key: 'glassmorphism',
    name: 'Glassmorphism',
    description: 'Frosted glass surfaces with backdrop blur, subtle borders, and translucent fills.',
    tier: 'core',
  },
  {
    key: 'neumorphism',
    name: 'Neumorphism',
    description: 'Dual-shadow depth on matching surfaces. Sculpted, tactile, distinctive.',
    tier: 'curated',
  },
]

export const CORE_TREATMENTS = TREATMENT_PRESETS.filter(t => t.tier === 'core')
export const CURATED_TREATMENTS = TREATMENT_PRESETS.filter(t => t.tier === 'curated')
