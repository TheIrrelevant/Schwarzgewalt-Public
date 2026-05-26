/**
 * @file Execution pipeline types for step-based generation engine
 * @module types/execution
 * @category type
 */

export type ExecutionStepTool = 'script' | 'set_variables' | 'batch_design' | 'open_document' | null

export interface ExecutionStepFile {
  path: string
  content: string
}

export interface McpCall {
  tool: string
  params: Record<string, unknown>
}

export interface RejectedToken {
  token: string
  reason: string
  value?: string | number
}

export interface AcceptedToken {
  token: string
  category: string
  value: string | number
}

export interface ExecutionStep {
  id: string
  stepNumber: number
  title: string
  description: string
  tool: ExecutionStepTool
  prompt: string
  estimatedTokens: number
  estimatedOps?: number
  dependencies: string[]
  optional: boolean
  enabled: boolean
  substeps?: ExecutionSubstep[]
  files?: ExecutionStepFile[]
  mcpCalls?: McpCall[]
  /** Tokens successfully injected into Figma (Step 2) */
  acceptedTokens?: AcceptedToken[]
  /** Tokens that could not be injected into Figma (Step 2) */
  rejectedTokens?: RejectedToken[]
}

export interface ExecutionSubstep {
  id: string
  title: string
  tool: ExecutionStepTool
  prompt: string
  estimatedTokens: number
  estimatedOps?: number
  mcpCalls?: McpCall[]
  componentKey?: string
}

export interface ExecutionPlan {
  steps: ExecutionStep[]
  totalEstimatedTokens: number
  totalEstimatedOps: number
}
