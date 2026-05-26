/**
 * @file Step 2 preparation for system token injection, component alias generation, and text style creation
 * @module engine/step2/inject-variables
 * @category engine
 */

import type { WizardState } from '../../../types/wizard'
import type { DesignVariableMap } from '../../../types/variables'
import type {
  ComponentTextStyleDefinition,
  ResolvedComponentAliasToken
} from '../../../types/component-tokens'
import { buildSystemTokens } from '../../../core/tokens/system-token-builder'
import { flattenSystemTokens } from '../../../types/system-tokens'
import { buildDesignTranslation } from '../../../core/tokens/variable-builder'
import { buildAliasTokensFromLibrary } from '../../../core/tokens/component-token-registry'
import { buildSystemTextStyles } from './build-typography-styles'

export interface Step2PreparationResult {
  systemVariables: DesignVariableMap
  systemTokenMap: Record<string, unknown>
  aliasTokens: ResolvedComponentAliasToken[]
  textStyles: ComponentTextStyleDefinition[]
}

export function prepareStep2Injection(state: WizardState): Step2PreparationResult {
  const systemTokens = buildSystemTokens(state)
  const flatTokenMap = flattenSystemTokens(systemTokens)
  const translation = buildDesignTranslation(flatTokenMap)
  const aliasTokens = buildAliasTokensFromLibrary(state.selectedComponents)
  const textStyles = buildSystemTextStyles(state)

  return {
    systemVariables: translation.variables,
    systemTokenMap: flatTokenMap,
    aliasTokens,
    textStyles,
  }
}
