/**
 * @file Main Step 4 orchestration executor — use_figma version
 * @module engine/step4/execute-step4
 * @category engine
 * @depends engine/figma/use-figma-runner, step4-page-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.2 — page creation via use_figma, tier executors create own callUseFigma
 */

import type { WizardState } from '../../../types/wizard'
import type { DesignVariableMap } from '../../../types/variables'
import { COMPONENT_ANATOMY_REGISTRY } from '../../../core/tokens/component-anatomy-registry'
import type { LibraryComponentAnatomy } from '../../../core/tokens/component-anatomy-registry'
import { makeCallUseFigma } from '../../figma/use-figma-runner'
import { createComponentPage, scanExistingComponentPages, removeIncompletePages } from './step4-page-utils'
import { executeTier0Component } from './tier0/execute-tier0'
import { executeTier1Component } from './tier1/execute-tier1'
import { executeTier2Component } from './tier2/execute-tier2'
import { executeTier3Component } from './tier3/execute-tier3'
import { executeTier4Component } from './tier4/execute-tier4'
import { executeTier5Component } from './tier5/execute-tier5'
import { executeTier6Component } from './tier6/execute-tier6'
import type {
  CallFigmaTool,
  Step4ComponentExecutionSummary,
  Step4ExecutionResult,
  Step4TierExecutionResult,
} from './types'

const TIER0_COMPONENT_KEYS = new Set([
  'avatar',
  'badge',
  'divider',
  'progress-bar',
  'skeleton',
  'spinner',
  'tag',
])

const TIER1_COMPONENT_KEYS = new Set([
  'button',
  'icon-button',
  'link',
  'switch',
  'toggle-button',
])

const TIER2_COMPONENT_KEYS = new Set([
  'checkbox',
  'radio-group',
])

const TIER3_COMPONENT_KEYS = new Set([
  'text-input',
  'password-input',
  'text-area',
  'range',
])

const TIER4_COMPONENT_KEYS = new Set([
  'alert',
  'avatar-group',
  'breadcrumb',
  'flag',
  'pagination',
  'popover',
  'tooltip',
  'empty-state',
  'inline-message',
  'stepper',
  'tabs',
  'card',
  'scroll-indicator',
])

const TIER5_COMPONENT_KEYS = new Set([
  'dialog',
  'select',
  'menu',
])

const TIER6_COMPONENT_KEYS = new Set([
  'sidebar',
  'appbar',
  'navbar',
])

type TierKey = 'tier-0' | 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4' | 'tier-5' | 'tier-6'

/**
 * Tier executors receive callFigmaTool and create their own callUseFigma internally.
 * This allows incremental migration — each tier switches independently.
 */
type TierExecutor = (
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  callFigmaTool: CallFigmaTool,
) => Promise<{ componentSetId: string; createdNodes: number }>

function resolveTier(componentKey: string): TierKey | null {
  if (TIER0_COMPONENT_KEYS.has(componentKey)) return 'tier-0'
  if (TIER1_COMPONENT_KEYS.has(componentKey)) return 'tier-1'
  if (TIER2_COMPONENT_KEYS.has(componentKey)) return 'tier-2'
  if (TIER3_COMPONENT_KEYS.has(componentKey)) return 'tier-3'
  if (TIER4_COMPONENT_KEYS.has(componentKey)) return 'tier-4'
  if (TIER5_COMPONENT_KEYS.has(componentKey)) return 'tier-5'
  if (TIER6_COMPONENT_KEYS.has(componentKey)) return 'tier-6'
  return null
}

const TIER_EXECUTORS: Record<TierKey, TierExecutor> = {
  'tier-0': executeTier0Component,
  'tier-1': executeTier1Component,
  'tier-2': executeTier2Component,
  'tier-3': executeTier3Component,
  'tier-4': executeTier4Component,
  'tier-5': executeTier5Component,
  'tier-6': executeTier6Component,
}

export interface Step4Options {
  continueMode?: boolean
}

export async function executeStep4(
  state: WizardState,
  _variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
  options: Step4Options = {},
): Promise<Step4ExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  const selectedKeys = state.selectedComponents.length > 0
    ? state.selectedComponents.map((key) => key.replace(/_/g, '-'))
    : Array.from(TIER0_COMPONENT_KEYS)

  // Scan existing pages (used by both continue and fresh mode for page numbering)
  const scanResult = await scanExistingComponentPages(callUseFigma)
  const existingPages = options.continueMode ? scanResult.existing : new Set<string>()
  let nextPageNumber = scanResult.nextPageNumber

  // Clean up incomplete pages (created but empty — from a previous failed run)
  if (scanResult.incomplete.size > 0) {
    const incompleteIds = [...scanResult.incomplete.values()]
    await removeIncompletePages(callUseFigma, incompleteIds)
    nextPageNumber = nextPageNumber - incompleteIds.length
  }

  const skippedComponents: string[] = []
  const failedComponents: string[] = []
  const tierResults = new Map<TierKey, { components: Step4ComponentExecutionSummary[]; firstPageId: string; totalNodes: number }>()

  for (const key of selectedKeys) {
    const anatomy = COMPONENT_ANATOMY_REGISTRY.get(key)
    if (!anatomy) continue

    // Skip components that already have a complete page in Figma
    if (existingPages.has(anatomy.componentName)) {
      skippedComponents.push(anatomy.componentName)
      continue
    }

    const tier = resolveTier(key)
    if (!tier) continue

    const executeFn = TIER_EXECUTORS[tier]
    if (!executeFn) continue

    // Orchestrator creates the page -- builders never touch page creation
    const { pageId } = await createComponentPage(callUseFigma, anatomy.componentName, nextPageNumber)
    nextPageNumber++

    // Tier executors receive callFigmaTool — each creates own callUseFigma internally
    const result = await executeFn(pageId, anatomy, callFigmaTool)

    // Post-build validation: if builder produced 0 nodes, mark as failed
    if (result.createdNodes === 0) {
      failedComponents.push(anatomy.componentName)
      continue
    }

    const tierState = tierResults.get(tier) ?? { components: [], firstPageId: '', totalNodes: 0 }
    if (!tierState.firstPageId) tierState.firstPageId = pageId
    tierState.totalNodes += result.createdNodes + 1
    tierState.components.push({
      componentKey: anatomy.componentKey,
      componentName: anatomy.componentName,
      frameId: result.componentSetId,
      createdNodes: result.createdNodes,
    })
    tierResults.set(tier, tierState)
  }

  const tiers: Step4TierExecutionResult[] = []
  for (const [tier, tierState] of tierResults) {
    tiers.push({
      tier,
      pageId: tierState.firstPageId,
      frameId: tierState.firstPageId,
      createdNodes: tierState.totalNodes,
      components: tierState.components,
    })
  }

  return {
    tiers,
    createdNodes: tiers.reduce((sum, t) => sum + t.createdNodes, 0),
    skippedComponents,
    failedComponents: failedComponents.length > 0 ? failedComponents : undefined,
  }
}
