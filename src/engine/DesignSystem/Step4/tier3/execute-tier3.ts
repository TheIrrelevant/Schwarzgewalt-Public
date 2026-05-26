/**
 * @file Tier-3 executor — dispatches to script generators, single use_figma call per component
 * @module engine/step4/tier3/execute-tier3
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — all tier-3 builders migrated, legacy registry removed
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { makeCallUseFigma } from '../../../figma/use-figma-runner'
import type { ComponentScriptResult } from '../../../figma/component-script-utils'
import type { CallFigmaTool } from '../types'
import { generateTextInputScript } from './text-input-builder'
import { generatePasswordInputScript } from './password-input-builder'
import { generateTextAreaScript } from './text-area-builder'
import { generateRangeScript } from './range-builder'

type ScriptGenerator = (anatomy: LibraryComponentAnatomy) => string

const SCRIPT_REGISTRY: Record<string, ScriptGenerator> = {
  'text-input': generateTextInputScript,
  'password-input': generatePasswordInputScript,
  'text-area': generateTextAreaScript,
  'range': generateRangeScript,
}

/** Components with >100 variants that need extended timeout */
const LARGE_COMPONENT_KEYS = new Set(['text-input'])

export interface Tier3BuilderResult {
  componentSetId: string
  createdNodes: number
}

/**
 * Builds a single Tier 3 component on the given page.
 * Page creation is handled by the main executor.
 */
export async function executeTier3Component(
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  callFigmaTool: CallFigmaTool,
): Promise<Tier3BuilderResult> {
  const componentKey = anatomy.componentKey.replace(/_/g, '-')

  const generator = SCRIPT_REGISTRY[componentKey]
  if (!generator) {
    return { componentSetId: '', createdNodes: 0 }
  }

  const callUseFigma = makeCallUseFigma(callFigmaTool)
  const script = generator(anatomy)
  const wrappedScript = wrapWithPageContext(pageId, script)
  const timeoutMs = LARGE_COMPONENT_KEYS.has(componentKey) ? 90_000 : undefined
  const result = await callUseFigma(wrappedScript, `Build ${anatomy.componentName}`, timeoutMs) as ComponentScriptResult
  return {
    componentSetId: result.componentSetId,
    createdNodes: result.createdNodes,
  }
}

function wrapWithPageContext(pageId: string, script: string): string {
  return `
    const _TARGET_PAGE_NODE = figma.getNodeById(${JSON.stringify(pageId)});
    if (!_TARGET_PAGE_NODE || _TARGET_PAGE_NODE.type !== 'PAGE') {
      throw new Error('Target page not found: ' + ${JSON.stringify(pageId)});
    }
    figma.currentPage = _TARGET_PAGE_NODE;
    ${script}
  `
}
