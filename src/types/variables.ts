/**
 * @file Design variable types for Figma variable generation
 * @module types/variables
 * @category type
 * @last-updated 2026-03-06T16:05:19Z
 * @last-model gpt-5-codex
 * @last-change edited
 * @last-updated 2026-03-06T16:43:33Z
 * @last-model gpt-5-codex
 * @last-change edited
 */
import type { ShadowCompositeValue } from './system-tokens'

export type DesignTokenPrimitiveValue = string | number | boolean

export interface DesignTokenExtensions {
  schwarzgewalt?: {
    category?: string
  }
}

export interface DesignVariable {
  $type: "color" | "string" | "number" | "boolean" | "shadow"
  $value: DesignTokenPrimitiveValue | ShadowCompositeValue
  $extensions?: DesignTokenExtensions
}

export type DesignVariableMap = Record<string, DesignVariable>

export type { ExecutionStepTool, ExecutionStep, ExecutionPlan } from './execution'

/** @deprecated Phase 8'de ExecutionStep ile değiştirilecek */
export interface PromptSection {
  id: string
  title: string
  description: string
  mcpTool: string
  prompt: string
  estimatedOps?: number
}

/** @deprecated Phase 8'de ExecutionPlan ile değiştirilecek */
export interface GeneratedOutput {
  sections: PromptSection[]
  tokenJson: string
  totalOps: number
}
