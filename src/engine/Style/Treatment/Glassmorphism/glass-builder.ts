/**
 * @file Glassmorphism treatment entry -- token injection + component apply (v5 tokens / v3 recipes)
 * @module engine/Style/Treatment/Glassmorphism/glass-builder
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @depends engine/Style/Treatment/Glassmorphism/glass-token-executor
 * @depends engine/Style/Treatment/Glassmorphism/glass-component-builder
 * @description
 *   Two-step orchestration:
 *     1. executeGlassmorphismTokens -- inject the v5 variable tree (staticTokens, raw primitives,
 *        elevation aliases, sub-preset aliases, color scale).
 *     2. applyGlassmorphismToComponents -- walk every COMPONENT_SET, resolve recipe + family + size
 *        per variant, and write FILL + 4-effect stack with the right token bindings.
 *
 *   Token injection runs first because the component builder binds shadow fields to sub-preset
 *   alias variables created by the executor. If injection fails, component apply is skipped.
 */

import type { CallFigmaTool } from '../types'
import type { TreatmentResult } from '../types'
import type { TreatmentOptions } from '../apply-treatment'
import { makeCallUseFigma } from '../../../figma/use-figma-runner'
import { executeGlassmorphismTokens } from './glass-token-executor'
import { applyGlassmorphismToComponents } from './glass-component-builder'

const COLLECTION_NAME = 'Schwarzgewalt Tokens'

export async function applyGlassmorphism(
  callFigmaTool: CallFigmaTool,
  onProgress?: (message: string) => void,
  options?: TreatmentOptions,
): Promise<TreatmentResult> {
  const report = (msg: string) => onProgress?.(msg)
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  report('Injecting glassmorphism tokens into Figma...')
  const tokens = await executeGlassmorphismTokens(callUseFigma, COLLECTION_NAME)

  if (tokens.failures.length > 0) {
    return {
      applied: 0,
      skipped: 0,
      failures: tokens.failures.map((f) => `Token injection: ${f}`),
      details: [
        `Glassmorphism token injection failed.`,
        `FLOAT injected/updated: ${tokens.floatInjected}.`,
        `COLOR injected/updated: ${tokens.colorInjected}.`,
        `Alias injected/updated: ${tokens.aliasInjected}.`,
      ],
    }
  }

  const tokenTotal = tokens.floatInjected + tokens.colorInjected + tokens.aliasInjected
  report(`Injected ${tokenTotal} glassmorphism tokens (purged ${tokens.stalePurged} stale).`)

  report('Applying glassmorphism to components...')
  const components = await applyGlassmorphismToComponents(callUseFigma, onProgress, options?.allowedKeys)

  return {
    applied: components.applied,
    skipped: components.skipped,
    failures: [
      ...components.failures.map((f) => `Component apply: ${f}`),
    ],
    details: [
      `Glassmorphism tokens: ${tokens.floatInjected} FLOAT + ${tokens.colorInjected} COLOR + ${tokens.aliasInjected} alias.`,
      `Purged ${tokens.stalePurged} stale glassmorphism variable(s).`,
      `Component apply: ${components.applied} variant(s) applied, ${components.skipped} skipped.`,
      ...components.details,
    ],
  }
}
