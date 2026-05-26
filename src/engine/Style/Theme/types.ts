/**
 * @file Theme engine types for preflight checks and mode injection
 * @module engine/Style/Theme/types
 * @category engine
 */

export interface FigmaApiResponse {
  ok?: boolean
  error?: string
  result?: unknown
}

export type CallFigmaTool = (
  tool: string,
  params?: Record<string, unknown>,
) => Promise<FigmaApiResponse>

export interface PreflightVariableCollectionInfo {
  id: string
  name: string
  variableCount: number
  modes: string[]
}

export interface PreflightCheck {
  label: string
  passed: boolean
  detail: string
}

export interface StylePreflightResult {
  ready: boolean
  checks: PreflightCheck[]
  collection: PreflightVariableCollectionInfo | null
  colorVariableCount: number
}

export interface ShadeOverride {
  tokenName: string
  standardHex: string
  lightHex: string
  darkHex: string
}

export interface ShadeScaleShiftResult {
  overrides: ShadeOverride[]
  skippedConstants: string[]
}

export interface ModeInjectionResult {
  createdModes: string[]
  overridesApplied: number
  failures: string[]
  skippedConstants: string[]
}
