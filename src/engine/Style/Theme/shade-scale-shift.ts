/**
 * @file Deterministic shade scale index shift for Light/Dark theme generation
 * @module engine/Style/Theme/shade-scale-shift
 * @category engine
 * @depends types/system-tokens, engine/Style/Theme/types
 */

import type { ColorShadeScale } from '../../../types/system-tokens'
import type { ShadeOverride, ShadeScaleShiftResult } from './types'

const SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const
const SHIFT_AMOUNT = 2
const PHYSICAL_CONSTANTS = new Set(['color-dark', 'color-light'])

function clampIndex(index: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, index))
}

function buildOverridesForScale(scale: ColorShadeScale): ShadeOverride[] {
  const maxIndex = SHADE_STEPS.length - 1

  return SHADE_STEPS.map((shade, index) => {
    const lightIndex = clampIndex(index - SHIFT_AMOUNT, 0, maxIndex)
    const darkIndex = clampIndex(index + SHIFT_AMOUNT, 0, maxIndex)

    return {
      tokenName: `${scale.name}-${shade}`,
      standardHex: scale.shades[shade],
      lightHex: scale.shades[SHADE_STEPS[lightIndex]],
      darkHex: scale.shades[SHADE_STEPS[darkIndex]],
    }
  })
}

export function generateShadeScaleShifts(
  scales: readonly ColorShadeScale[],
  utilityConstants?: Record<string, string>,
): ShadeScaleShiftResult {
  const overrides: ShadeOverride[] = []
  const skippedConstants: string[] = []

  for (const scale of scales) {
    overrides.push(...buildOverridesForScale(scale))
  }

  if (utilityConstants) {
    for (const key of Object.keys(utilityConstants)) {
      if (PHYSICAL_CONSTANTS.has(key)) {
        skippedConstants.push(key)
      }
    }
  }

  return { overrides, skippedConstants }
}
