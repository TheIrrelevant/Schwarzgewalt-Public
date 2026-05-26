/**
 * @file Style engine orchestrator -- re-exports Theme and Treatment public APIs
 * @module engine/Style
 * @category engine
 */

// ── Theme ────────────────────────────────────────────────────────
export { runStylePreflight } from './Theme/preflight'
export { generateShadeScaleShifts } from './Theme/shade-scale-shift'
export { injectThemeModes } from './Theme/inject-theme-modes'

// ── Treatment ────────────────────────────────────────────────────
export { applyTreatment } from './Treatment/apply-treatment'

// ── Types ────────────────────────────────────────────────────────
export type {
  FigmaApiResponse,
  CallFigmaTool,
  PreflightCheck,
  PreflightVariableCollectionInfo,
  StylePreflightResult,
  ShadeOverride,
  ShadeScaleShiftResult,
  ModeInjectionResult,
} from './Theme/types'

export type { TreatmentResult } from './Treatment/types'
export type { TreatmentOptions } from './Treatment/apply-treatment'
