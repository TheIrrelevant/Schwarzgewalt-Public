/**
 * @file Shared Step 4 execution types
 * @module engine/step4/types
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.2 — add CallUseFigma re-export for use_figma migration
 */

import type { LibraryComponentAnatomy } from '../../../core/tokens/component-anatomy-registry'

export type { CallUseFigma } from '../../figma/use-figma-runner'
export { makeCallUseFigma } from '../../figma/use-figma-runner'

export interface FigmaApiResponse {
  ok?: boolean
  error?: string
  result?: unknown
}

export type CallFigmaTool = (tool: string, params?: Record<string, unknown>) => Promise<FigmaApiResponse>

export type Step4Tier = 'tier-0' | 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4' | 'tier-5' | 'tier-6'

export interface Step4ComponentExecutionSummary {
  componentKey: string
  componentName: string
  frameId: string
  createdNodes: number
}

export interface Step4TierExecutionResult {
  tier: Step4Tier
  pageId: string
  frameId: string
  createdNodes: number
  components: Step4ComponentExecutionSummary[]
}

export interface Step4ExecutionResult {
  tiers: Step4TierExecutionResult[]
  createdNodes: number
  skippedComponents?: string[]
  failedComponents?: string[]
  missingTokens?: string[]
}

export interface Step4ExecutorContext {
  anatomies: LibraryComponentAnatomy[]
  selectedComponentKeys: string[]
}
