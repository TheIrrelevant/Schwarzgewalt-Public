/**
 * @file Treatment engine types
 * @module engine/Style/Treatment/types
 * @category engine
 * @depends engine/Style/Theme/types
 */

export type { CallFigmaTool, FigmaApiResponse } from '../Theme/types'

export interface TreatmentResult {
  readonly applied: number
  readonly skipped: number
  readonly failures: string[]
  readonly details: string[]
}
