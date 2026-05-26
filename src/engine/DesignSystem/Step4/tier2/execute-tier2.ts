/**
 * @file Tier-2 executor — dispatches to script generators, single use_figma call per component
 * @module engine/step4/tier2/execute-tier2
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
import { generateCheckboxScript } from './checkbox-builder'
import { generateRadioScript } from './radio-builder'

type ScriptGenerator = (anatomy: LibraryComponentAnatomy) => string

const SCRIPT_REGISTRY: Record<string, ScriptGenerator> = {
  'checkbox': generateCheckboxScript,
  'radio-group': generateRadioScript,
}

/** @deprecated — kept for unmigrated builders (radio-group), remove when all tier-2 builders use script generators */
export interface Tier2BuilderContext {
  callFigmaTool: CallFigmaTool
  createFrameNode: (params: Record<string, unknown>) => Promise<string>
  createTextNode: (parentId: string, name: string, text: string, styleName: string) => Promise<string>
  bindFillToken: (nodeId: string, tokenName: string) => Promise<void>
  bindStrokeToken: (nodeId: string, tokenName: string) => Promise<void>
  bindSpacingToken: (nodeId: string, property: string, tokenName: string) => Promise<void>
  applyTextStyle: (nodeId: string, styleName: string) => Promise<void>
}

/** @deprecated — kept for unmigrated builders */
export interface Tier2BuilderResult {
  componentSetId: string
  createdNodes: number
}

/**
 * Builds a single Tier-2 component on the given page via one use_figma call.
 * Page creation is handled by the main executor (execute-step4.ts).
 */
export async function executeTier2Component(
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  callFigmaTool: CallFigmaTool,
): Promise<{ componentSetId: string; createdNodes: number }> {
  const key = anatomy.componentKey.replace(/_/g, '-')

  // Migrated builders — script generator + use_figma
  const generator = SCRIPT_REGISTRY[key]
  if (generator) {
    const callUseFigma = makeCallUseFigma(callFigmaTool)
    const script = generator(anatomy)
    const wrappedScript = wrapWithPageContext(pageId, script)
    const result = await callUseFigma(wrappedScript, `Build ${anatomy.componentName}`) as ComponentScriptResult
    return {
      componentSetId: result.componentSetId,
      createdNodes: result.createdNodes,
    }
  }

  // Legacy builders — sequential bridge calls (radio-group, pending migration)
  return executeLegacyBuilder(pageId, anatomy, callFigmaTool)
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

// ── Legacy support (remove when all tier-2 builders migrated) ──

import { mapSystemTokenNameToFigmaPath } from '../../Step2/token-name-mapping'

interface FigmaVariable { id: string; name: string }
interface FigmaTextStyle { id: string; name: string }

type LegacyBuilderFn = (
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  ctx: Tier2BuilderContext,
) => Promise<Tier2BuilderResult>

const LEGACY_REGISTRY: Record<string, LegacyBuilderFn> = {
}

async function executeLegacyBuilder(
  pageId: string,
  anatomy: LibraryComponentAnatomy,
  callFigmaTool: CallFigmaTool,
): Promise<Tier2BuilderResult> {
  const key = anatomy.componentKey.replace(/_/g, '-')
  const builder = LEGACY_REGISTRY[key]
  if (!builder) {
    return { componentSetId: '', createdNodes: 0 }
  }

  const variableRegistry = await fetchVariableRegistry(callFigmaTool)
  const textStyleRegistry = await fetchTextStyleRegistry(callFigmaTool)

  return builder(pageId, anatomy, {
    callFigmaTool,
    createFrameNode: (params) => createFrameNode(callFigmaTool, params),
    createTextNode: (parentId, name, text, styleName) =>
      createTextNode(callFigmaTool, parentId, name, text, styleName, textStyleRegistry),
    bindFillToken: (nodeId, tokenName) =>
      bindFillToken(nodeId, tokenName, variableRegistry, callFigmaTool),
    bindStrokeToken: (nodeId, tokenName) =>
      bindStrokeToken(nodeId, tokenName, variableRegistry, callFigmaTool),
    bindSpacingToken: (nodeId, property, tokenName) =>
      bindSpacingToken(nodeId, property, tokenName, variableRegistry, callFigmaTool),
    applyTextStyle: (nodeId, styleName) =>
      applyTextStyleToNode(nodeId, styleName, textStyleRegistry, callFigmaTool),
  })
}

async function fetchVariableRegistry(callFigmaTool: CallFigmaTool): Promise<Map<string, string>> {
  const response = await callFigmaTool('get_local_variables')
  const variables = (response.result as FigmaVariable[] | undefined) ?? []
  return new Map(variables.map((v) => [v.name, v.id]))
}

async function fetchTextStyleRegistry(callFigmaTool: CallFigmaTool): Promise<Map<string, string>> {
  const response = await callFigmaTool('get_styles')
  const result = response.result as
    | FigmaTextStyle[]
    | { texts?: FigmaTextStyle[]; styles?: FigmaTextStyle[] }
    | undefined
  const styles = Array.isArray(result)
    ? result
    : result?.texts ?? result?.styles ?? []
  return new Map(styles.map((s) => [s.name, s.id]))
}

async function createNode(
  callFigmaTool: CallFigmaTool,
  tool: string,
  params: Record<string, unknown>,
): Promise<string> {
  const response = await callFigmaTool(tool, params)
  const result = response.result as { id?: string; nodeId?: string } | undefined
  const nodeId = result?.id ?? result?.nodeId
  if (!nodeId) {
    throw new Error(`Figma tool ${tool} did not return a node id`)
  }
  return nodeId
}

async function createFrameNode(
  callFigmaTool: CallFigmaTool,
  params: Record<string, unknown>,
): Promise<string> {
  const nodeId = await createNode(callFigmaTool, 'create_frame', params)
  if (params.layoutSizingHorizontal || params.layoutSizingVertical) {
    await callFigmaTool('set_layout_sizing', {
      nodeId,
      layoutSizingHorizontal: params.layoutSizingHorizontal,
      layoutSizingVertical: params.layoutSizingVertical,
    })
  }
  return nodeId
}

async function createTextNode(
  callFigmaTool: CallFigmaTool,
  parentId: string,
  name: string,
  text: string,
  styleName: string,
  textStyleRegistry: Map<string, string>,
): Promise<string> {
  const nodeId = await createNode(callFigmaTool, 'create_text', { parentId, name, text })
  const styleId = textStyleRegistry.get(styleName)
  if (styleId) {
    await callFigmaTool('apply_text_style', { nodeId, styleId })
  }
  return nodeId
}

function variablesPathLookup(tokenName: string, registry: Map<string, string>): string {
  const direct = registry.get(tokenName)
  if (direct) return direct

  const mappedPath = tokenName.includes('/') ? tokenName : mapSystemTokenNameToFigmaPath(tokenName)
  const mapped = registry.get(mappedPath)
  if (mapped) return mapped

  const fallback = registry.get(tokenName.replace(/_/g, '-'))
  if (fallback) return fallback

  throw new Error(`Missing Figma variable "${tokenName}"`)
}

async function bindFillToken(
  nodeId: string,
  tokenName: string,
  registry: Map<string, string>,
  callFigmaTool: CallFigmaTool,
): Promise<void> {
  const variableId = variablesPathLookup(tokenName, registry)
  await callFigmaTool('bind_variable', { nodeId, property: 'fill', variableId })
}

async function bindStrokeToken(
  nodeId: string,
  tokenName: string,
  registry: Map<string, string>,
  callFigmaTool: CallFigmaTool,
): Promise<void> {
  const variableId = variablesPathLookup(tokenName, registry)
  await callFigmaTool('bind_variable', { nodeId, property: 'stroke', variableId })
}

async function bindSpacingToken(
  nodeId: string,
  property: string,
  tokenName: string,
  registry: Map<string, string>,
  callFigmaTool: CallFigmaTool,
): Promise<void> {
  const variableId = variablesPathLookup(tokenName, registry)
  await callFigmaTool('bind_variable', { nodeId, property, variableId })
}

async function applyTextStyleToNode(
  nodeId: string,
  styleName: string,
  textStyleRegistry: Map<string, string>,
  callFigmaTool: CallFigmaTool,
): Promise<void> {
  const styleId = textStyleRegistry.get(styleName)
  if (styleId) {
    await callFigmaTool('apply_text_style', { nodeId, styleId })
  }
}
