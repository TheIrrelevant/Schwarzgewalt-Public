/**
 * @file Figma mode injection -- creates Light/Dark modes and sets per-variable hex overrides
 * @module engine/Style/Theme/inject-theme-modes
 * @category engine
 * @depends engine/Style/Theme/types
 */

import type {
  CallFigmaTool,
  ShadeOverride,
  ModeInjectionResult,
} from './types'

interface VariableEntry {
  id?: string
  name?: string
  resolvedType?: string
}

interface InjectThemeModesParams {
  callFigmaTool: CallFigmaTool
  collectionId: string
  overrides: readonly ShadeOverride[]
  skippedConstants: readonly string[]
}

function parseVariables(raw: unknown): VariableEntry[] {
  if (Array.isArray(raw)) return raw as VariableEntry[]
  if (raw && typeof raw === 'object' && 'variables' in raw) {
    return (raw as { variables: VariableEntry[] }).variables ?? []
  }
  return []
}

function extractTokenSuffix(figmaName: string): string {
  // "color/primary/500" -> "primary-500"
  const parts = figmaName.split('/')
  if (parts.length >= 3) {
    return `${parts[parts.length - 2]}-${parts[parts.length - 1]}`
  }
  if (parts.length === 2) {
    return `${parts[0]}-${parts[1]}`
  }
  return figmaName
}

async function createMode(
  callFigmaTool: CallFigmaTool,
  collectionId: string,
  modeName: string,
): Promise<string | null> {
  const response = await callFigmaTool('variables_create_mode', {
    collectionId,
    modeName,
  })
  if (response.error) return null
  const result = response.result
  // Handle various response shapes from FigmaKraftwerk
  if (typeof result === 'string') return result
  if (result && typeof result === 'object') {
    const r = result as Record<string, unknown>
    return (r.modeId ?? r.id ?? r.mode_id ?? null) as string | null
  }
  return null
}

export async function injectThemeModes(
  params: InjectThemeModesParams,
): Promise<ModeInjectionResult> {
  const { callFigmaTool, collectionId, overrides, skippedConstants } = params
  const createdModes: string[] = []
  const failures: string[] = []
  let overridesApplied = 0

  // 1. Create Light and Dark modes
  const lightModeId = await createMode(callFigmaTool, collectionId, 'Light')
  createdModes.push('Light')
  const darkModeId = await createMode(callFigmaTool, collectionId, 'Dark')
  createdModes.push('Dark')

  if (!lightModeId || !darkModeId) {
    failures.push('FREE_PLAN_LIMIT')
    return { createdModes: [], overridesApplied, failures, skippedConstants: [...skippedConstants] }
  }

  if (overrides.length === 0) {
    return { createdModes, overridesApplied, failures, skippedConstants: [...skippedConstants] }
  }

  // 2. Fetch all COLOR variables to build token-name -> variableId map
  const colorResponse = await callFigmaTool('get_local_variables', {
    resolvedType: 'COLOR',
  })
  const colorVars = parseVariables(colorResponse.result)

  const varIdByTokenName = new Map<string, string>()
  for (const v of colorVars) {
    if (v.id && v.name) {
      varIdByTokenName.set(extractTokenSuffix(v.name), v.id)
    }
  }

  // 3. Set per-variable overrides for Light and Dark modes
  for (const override of overrides) {
    const variableId = varIdByTokenName.get(override.tokenName)
    if (!variableId) {
      failures.push(`No Figma variable found for token "${override.tokenName}"`)
      continue
    }

    // Light mode
    const lightResponse = await callFigmaTool('set_variable_value', {
      variableId,
      value: override.lightHex,
      modeId: lightModeId,
    })
    if (lightResponse.ok !== false && !lightResponse.error) {
      overridesApplied += 1
    } else {
      failures.push(`Light override failed for "${override.tokenName}": ${lightResponse.error ?? 'unknown'}`)
    }

    // Dark mode
    const darkResponse = await callFigmaTool('set_variable_value', {
      variableId,
      value: override.darkHex,
      modeId: darkModeId,
    })
    if (darkResponse.ok !== false && !darkResponse.error) {
      overridesApplied += 1
    } else {
      failures.push(`Dark override failed for "${override.tokenName}": ${darkResponse.error ?? 'unknown'}`)
    }
  }

  return {
    createdModes,
    overridesApplied,
    failures,
    skippedConstants: [...skippedConstants],
  }
}
