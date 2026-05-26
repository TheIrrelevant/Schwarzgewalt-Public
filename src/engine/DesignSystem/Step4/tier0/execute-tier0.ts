/**
 * @file Tier-0 executor — dispatches to script generators, single use_figma call per component
 * @module engine/step4/tier0/execute-tier0
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/component-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — migrate from sequential bridge calls to use_figma script generators
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { makeCallUseFigma } from '../../../figma/use-figma-runner'
import type { ComponentScriptResult } from '../../../figma/component-script-utils'
import type { CallFigmaTool } from '../types'
import { generateAvatarScript } from './avatar-builder'
import { generateBadgeScript } from './badge-builder'
import { generateDividerScript } from './divider-builder'
import { generateProgressBarScript } from './progress-bar-builder'
import { generateSkeletonScript } from './skeleton-builder'
import { generateSpinnerScript } from './spinner-builder'
import { generateTagScript } from './tag-builder'

type ScriptGenerator = (anatomy: LibraryComponentAnatomy) => string

const BUILDER_REGISTRY: Record<string, ScriptGenerator> = {
  'badge': generateBadgeScript,
  'avatar': generateAvatarScript,
  'divider': generateDividerScript,
  'spinner': generateSpinnerScript,
  'skeleton': generateSkeletonScript,
  'tag': generateTagScript,
  'progress-bar': generateProgressBarScript,
}

/**
 * Builds a single Tier-0 component on the given page via one use_figma call.
 * Page creation is handled by the main executor (execute-step4.ts).
 * The script is wrapped with a page-set preamble to ensure figma.currentPage
 * points to the correct page (state does not persist between use_figma calls).
 */
export async function executeTier0Component(
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  callFigmaTool: CallFigmaTool,
): Promise<{ componentSetId: string; createdNodes: number }> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)
  const key = anatomy.componentKey.replace(/_/g, '-')

  const generator = BUILDER_REGISTRY[key]
  if (!generator) {
    throw new Error(`Unknown tier-0 component: ${key}`)
  }

  const script = generator(anatomy)
  const wrappedScript = wrapWithPageContext(pageId, script)
  const result = await callUseFigma(wrappedScript, `Build ${anatomy.componentName}`) as ComponentScriptResult

  return {
    componentSetId: result.componentSetId,
    createdNodes: result.createdNodes,
  }
}

/**
 * Wraps a builder script with page context restoration.
 * figma.currentPage does not persist between use_figma eval calls,
 * so we must explicitly set it at the start of each builder script.
 */
function wrapWithPageContext(pageId: string, script: string): string {
  return `
    // --- Page context restoration ---
    // Store direct node reference — figma.currentPage is unreliable in eval context
    const _TARGET_PAGE_NODE = figma.getNodeById(${JSON.stringify(pageId)});
    if (!_TARGET_PAGE_NODE || _TARGET_PAGE_NODE.type !== 'PAGE') {
      throw new Error('Target page not found: ' + ${JSON.stringify(pageId)});
    }
    figma.currentPage = _TARGET_PAGE_NODE;
    // --- End page context ---
    ${script}
  `
}
