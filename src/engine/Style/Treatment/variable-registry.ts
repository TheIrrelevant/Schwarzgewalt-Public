/**
 * @file Fetches Figma variable registry for token binding
 * @module engine/Style/Treatment/variable-registry
 * @category engine
 * @depends engine/Style/Theme/types
 */

import type { CallFigmaTool } from './types'

interface FigmaVariable {
  readonly id: string
  readonly name: string
}

export async function fetchVariableRegistry(
  callFigmaTool: CallFigmaTool,
): Promise<Map<string, string>> {
  const response = await callFigmaTool('get_local_variables')
  const raw = response.result
  let variables: FigmaVariable[] = []
  if (Array.isArray(raw)) {
    variables = raw as FigmaVariable[]
  } else if (raw && typeof raw === 'object' && 'variables' in raw) {
    variables = (raw as { variables: FigmaVariable[] }).variables ?? []
  }
  return new Map(variables.map((v) => [v.name, v.id]))
}
