/**
 * @file Tier-4 executor — dispatches to script generators, single use_figma call per component
 * @module engine/step4/tier4/execute-tier4
 * @category engine
 * @depends engine/figma/use-figma-runner, engine/figma/component-script-utils
 * @last-updated 2026-04-21T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change card added to SCRIPT_REGISTRY + LARGE_COMPONENT_KEYS (216 variants)
 */

import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { makeCallUseFigma } from '../../../figma/use-figma-runner'
import type { ComponentScriptResult } from '../../../figma/component-script-utils'
import type { CallFigmaTool } from '../types'
import { generateTooltipScript } from './tooltip-builder'
import { generateAvatarGroupScript } from './avatar-group-builder'
import { generateBreadcrumbScript } from './breadcrumb-builder'
import { generateTabsScript } from './tabs-builder'
import { generateStepperScript } from './stepper-builder'
import { generateAlertScript } from './alert-builder'
import { generateFlagScript } from './flag-builder'
import { generatePaginationScript } from './pagination-builder'
import { generatePopoverScript } from './popover-builder'
import { generateInlineMessageScript } from './inline-message-builder'
import { generateEmptyStateScript } from './empty-state-builder'
import { generateCardScript } from './card-builder'
import { generateScrollIndicatorScript } from './scroll-indicator-builder'

type ScriptGenerator = (anatomy: LibraryComponentAnatomy) => string

const SCRIPT_REGISTRY: Record<string, ScriptGenerator> = {
  'tooltip': generateTooltipScript,
  'avatar-group': generateAvatarGroupScript,
  'breadcrumb': generateBreadcrumbScript,
  'tabs': generateTabsScript,
  'stepper': generateStepperScript,
  'alert': generateAlertScript,
  'flag': generateFlagScript,
  'pagination': generatePaginationScript,
  'popover': generatePopoverScript,
  'inline-message': generateInlineMessageScript,
  'empty-state': generateEmptyStateScript,
  'card': generateCardScript,
  'scroll-indicator': generateScrollIndicatorScript,
}

/** Components with >100 variants that need extended timeout */
const LARGE_COMPONENT_KEYS = new Set<string>([])

export interface Tier4BuilderResult {
  componentSetId: string
  createdNodes: number
}

/**
 * Builds a single Tier 4 component on the given page.
 * Page creation is handled by the main executor.
 */
export async function executeTier4Component(
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  callFigmaTool: CallFigmaTool,
): Promise<Tier4BuilderResult> {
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
