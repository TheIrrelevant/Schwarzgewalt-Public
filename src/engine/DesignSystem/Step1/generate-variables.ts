/**
 * @file Step 1 — Generate design variables from wizard state
 * @module engine/step1/generate-variables
 * @category engine
 */

import type { WizardState } from '../../../types/wizard'
import type { DesignVariableMap } from '../../../types/variables'
import type { VariableTranslationResult } from '../../../core/tokens/variable-builder'
import { buildSystemTokens } from '../../../core/tokens/system-token-builder'
import { flattenSystemTokens } from '../../../types/system-tokens'
import { buildDesignTranslation } from '../../../core/tokens/variable-builder'

export interface GenerateVariablesResult {
  variables: DesignVariableMap
  translation: VariableTranslationResult
  flatTokenCount: number
}

export function generateVariables(state: WizardState): GenerateVariablesResult {
  const systemTokens = buildSystemTokens(state)
  const flatMap = flattenSystemTokens(systemTokens)

  // Single theme — no dark/light split
  const translation = buildDesignTranslation(flatMap)

  return {
    variables: translation.variables,
    translation,
    flatTokenCount: Object.keys(flatMap).length,
  }
}
