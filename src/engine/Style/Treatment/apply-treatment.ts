/**
 * @file Treatment router -- delegates to treatment-specific builders via orchestrator
 * @module engine/Style/Treatment/apply-treatment
 * @category engine
 * @depends engine/Style/Treatment/Soft/soft-builder
 * @depends engine/Style/Treatment/Neumorphism/neumorphism-builder
 * @depends engine/Style/Treatment/Glassmorphism/glass-builder
 */

import type { CallFigmaTool } from './types'
import type { TreatmentResult } from './types'
import type { TreatmentKey } from '../../../types/wizard'
import { applySoft } from './Soft/soft-builder'
import { applyNeumorphism } from './Neumorphism/neumorphism-builder'
import { applyGlassmorphism } from './Glassmorphism/glass-builder'

export type { TreatmentResult }

export interface TreatmentOptions {
  readonly surfaceColor?: string
  /**
   * Optional component-key scope filter. When set, builders apply ONLY to component
   * sets whose snake_case key is included here. When undefined or empty, treatment
   * applies to every discovered component set as before.
   */
  readonly allowedKeys?: ReadonlySet<string>
}

type BuilderFn = (c: CallFigmaTool, p?: (m: string) => void, o?: TreatmentOptions) => Promise<TreatmentResult>

const BUILDERS: Record<string, BuilderFn> = {
  soft: applySoft,
  neumorphism: applyNeumorphism,
  glassmorphism: applyGlassmorphism,
}

export async function applyTreatment(
  callFigmaTool: CallFigmaTool,
  treatmentKey: TreatmentKey,
  onProgress?: (message: string) => void,
  options?: TreatmentOptions,
): Promise<TreatmentResult> {
  const builder = BUILDERS[treatmentKey]

  if (!builder) {
    return {
      applied: 0,
      skipped: 0,
      failures: [`Treatment "${treatmentKey}" is not yet implemented.`],
      details: [],
    }
  }

  return builder(callFigmaTool, onProgress, options)
}
