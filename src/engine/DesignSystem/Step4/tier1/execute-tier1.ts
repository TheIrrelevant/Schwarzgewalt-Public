/**
 * @file Tier-1 executor — dispatches to script generators, single use_figma call per component
 * @module engine/step4/tier1/execute-tier1
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/component-script-utils
 * @last-updated 2026-04-14T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — migrate from sequential bridge calls to use_figma script generators
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { makeCallUseFigma } from '../../../figma/use-figma-runner'
import type { ComponentScriptResult } from '../../../figma/component-script-utils'
import type { CallFigmaTool } from '../types'
import { generateButtonScript } from './button-builder'
import { generateIconButtonScript } from './icon-button-builder'
import { generateLinkScript } from './link-builder'
import { generateSwitchScript } from './switch-builder'
import { generateToggleButtonScript } from './toggle-button-builder'

/** @deprecated — kept for unmigrated builders, remove when all tier-1 builders use script generators */
export interface Tier1BuilderContext {
  callFigmaTool: CallFigmaTool
  createFrameNode: (params: Record<string, unknown>) => Promise<string>
  createTextNode: (parentId: string, name: string, text: string, styleName: string) => Promise<string>
  bindFillToken: (nodeId: string, tokenName: string) => Promise<void>
  bindStrokeToken: (nodeId: string, tokenName: string) => Promise<void>
  bindSpacingToken: (nodeId: string, property: string, tokenName: string) => Promise<void>
  applyTextStyle: (nodeId: string, styleName: string) => Promise<void>
}

/** @deprecated — kept for unmigrated builders */
export interface Tier1BuilderResult {
  componentSetId: string
  createdNodes: number
}

type ScriptGenerator = (anatomy: LibraryComponentAnatomy) => string

const BUILDER_REGISTRY: Record<string, ScriptGenerator> = {
  'button': generateButtonScript,
  'icon-button': generateIconButtonScript,
  'link': generateLinkScript,
  'switch': generateSwitchScript,
  'toggle-button': generateToggleButtonScript,
}

/** Components with >100 variants that need extended timeout */
const LARGE_COMPONENT_KEYS = new Set(['button', 'icon-button', 'toggle-button'])

/**
 * Builds a single Tier-1 component on the given page via one use_figma call.
 * Page creation is handled by the main executor (execute-step4.ts).
 */
export async function executeTier1Component(
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  callFigmaTool: CallFigmaTool,
): Promise<{ componentSetId: string; createdNodes: number }> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)
  const key = anatomy.componentKey.replace(/_/g, '-')

  const generator = BUILDER_REGISTRY[key]
  if (!generator) {
    throw new Error(`Unknown tier-1 component: ${key}`)
  }

  const script = generator(anatomy)
  const wrappedScript = wrapWithPageContext(pageId, script)
  // Large components (button=252 variants) need more than default 30s
  const timeoutMs = LARGE_COMPONENT_KEYS.has(key) ? 90_000 : undefined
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
