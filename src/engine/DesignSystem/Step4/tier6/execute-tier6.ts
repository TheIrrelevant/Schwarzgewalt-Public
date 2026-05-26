/**
 * @file Tier-6 executor — dispatches to script generators, single use_figma call per component
 * @module engine/step4/tier6/execute-tier6
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/component-script-utils
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3 — rewrite to use_figma script pattern (matching tier5), sidebar + appbar registered
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { makeCallUseFigma } from '../../../figma/use-figma-runner'
import type { ComponentScriptResult } from '../../../figma/component-script-utils'
import type { CallFigmaTool } from '../types'
import { generateSidebarScript } from './sidebar-builder'
import { generateAppbarScript } from './appbar-builder'
import { generateNavbarScript } from './navbar-builder'

export interface Tier6BuilderResult {
  componentSetId: string
  createdNodes: number
}

// ── Script registry (use_figma pattern) ──

type ScriptGenerator = (anatomy: LibraryComponentAnatomy) => string

const SCRIPT_REGISTRY: Record<string, ScriptGenerator> = {
  'sidebar': generateSidebarScript,
  'appbar': generateAppbarScript,
  'navbar': generateNavbarScript,
}

/** Components with >100 variants that need extended timeout */
const LARGE_COMPONENT_KEYS = new Set<string>([])

/**
 * Builds a single Tier 6 component on the given page.
 * Page creation is handled by the main executor.
 */
export async function executeTier6Component(
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  callFigmaTool: CallFigmaTool,
): Promise<Tier6BuilderResult> {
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
