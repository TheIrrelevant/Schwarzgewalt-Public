/**
 * @file Soft treatment builder -- applies elevation shadows to Figma components
 * @module engine/Style/Treatment/Soft/soft-builder
 * @category engine
 * @depends Library/Style/soft/soft-tokens.json
 * @depends Library/Style/soft/recipe-*.json
 */

import type { CallFigmaTool } from '../types'
import type { TreatmentResult } from '../types'
import type { ComponentSetInfo } from '../component-discovery'
import type { SurfaceRole, TreatmentBuilder } from '../orchestrator'
import { runTreatment } from '../orchestrator'
import { resolveVariantState } from '../variant-resolver'
import { parseHexColor } from '../color-utils'
import { ELEVATION_VALUES } from '../elevation-values'
import { mapSystemTokenNameToFigmaPath } from '../../../DesignSystem/Step2/token-name-mapping'

import softTokens from '../../../../../Library/Style/soft/soft-tokens.json'
import recipeNone from '../../../../../Library/Style/soft/recipe-none.json'
import recipeInline from '../../../../../Library/Style/soft/recipe-inline.json'
import recipeControl from '../../../../../Library/Style/soft/recipe-control.json'
import recipeContained from '../../../../../Library/Style/soft/recipe-contained.json'
import recipeOverlay from '../../../../../Library/Style/soft/recipe-overlay.json'
import recipePersistent from '../../../../../Library/Style/soft/recipe-persistent.json'

// ── Types ─────────────────────────────────────────────────────────

interface RecipeBaseState {
  readonly action: string
  readonly effect?: string
  readonly then?: string
  readonly token?: string
  readonly reason?: string
}

interface RecipeStateOverride {
  readonly action: string
  readonly token: string
  readonly focusRing?: boolean
}

interface SoftRecipe {
  readonly surfaceRole: SurfaceRole
  readonly appliesTo: readonly string[]
  readonly effectType: string
  readonly targetNode: string
  readonly removeEffectWhenZero: boolean
  readonly baseState: RecipeBaseState
  readonly stateOverrides: Readonly<Record<string, RecipeStateOverride>>
  readonly unsupportedStates: readonly string[]
}

interface TreatmentTokenMap {
  readonly treatmentKey: string
  readonly aliases: Readonly<Record<string, string>>
}

// ── Recipe + Token Registry ───────────────────────────────────────

const RECIPE_MAP: Record<SurfaceRole, SoftRecipe> = {
  none: recipeNone as unknown as SoftRecipe,
  inline: recipeInline as unknown as SoftRecipe,
  control: recipeControl as unknown as SoftRecipe,
  contained: recipeContained as unknown as SoftRecipe,
  overlay: recipeOverlay as unknown as SoftRecipe,
  persistent: recipePersistent as unknown as SoftRecipe,
}

const TOKEN_MAP: TreatmentTokenMap = softTokens as unknown as TreatmentTokenMap

// ── Helpers ───────────────────────────────────────────────────────

function resolveElevationToken(aliasKey: string): string {
  return TOKEN_MAP.aliases[aliasKey] ?? 'elevation-0'
}

// ── Core Shadow Application ───────────────────────────────────────

async function applyDropShadowBaseline(
  callFigmaTool: CallFigmaTool,
  nodeId: string,
  elevationKey: string,
): Promise<boolean> {
  const values = ELEVATION_VALUES[elevationKey]
  if (!values) return false

  const colorRgba = elevationKey === 'elevation-0'
    ? { r: 0, g: 0, b: 0, a: 0 }
    : parseHexColor(values.color)

  const response = await callFigmaTool('set_effects', {
    nodeId,
    effects: [{
      type: 'DROP_SHADOW',
      visible: true,
      color: colorRgba,
      offset: { x: values.offsetX, y: values.offsetY },
      radius: values.blur,
      spread: values.spread,
    }],
  })

  return !response.error
}

async function bindElevationProperties(
  callFigmaTool: CallFigmaTool,
  nodeId: string,
  elevationKey: string,
  variableRegistry: Map<string, string>,
): Promise<{ bound: number; failed: number }> {
  const fields = ['offset-x', 'offset-y', 'blur', 'spread', 'color'] as const
  const figmaFields = ['offsetX', 'offsetY', 'radius', 'spread', 'color'] as const
  let bound = 0
  let failed = 0

  for (let i = 0; i < fields.length; i++) {
    const tokenName = `${elevationKey}-${fields[i]}`
    const figmaPath = mapSystemTokenNameToFigmaPath(tokenName)
    const variableId = variableRegistry.get(figmaPath)

    if (!variableId) {
      failed++
      continue
    }

    const response = await callFigmaTool('bind_variable', {
      nodeId,
      property: `effect.0.${figmaFields[i]}`,
      variableId,
    })

    if (response.error) {
      failed++
    } else {
      bound++
    }
  }

  return { bound, failed }
}

// ── Per-Component Application ─────────────────────────────────────

async function applyRecipeToComponent(
  callFigmaTool: CallFigmaTool,
  componentSet: ComponentSetInfo,
  role: SurfaceRole,
  variableRegistry: Map<string, string>,
  onDetail: (msg: string) => void,
): Promise<{ applied: boolean; variantsFailed: number }> {
  const recipe = RECIPE_MAP[role]

  if (recipe.baseState.action === 'skip') {
    onDetail(`${componentSet.key}: skipped (surfaceRole=none)`)
    return { applied: false, variantsFailed: 0 }
  }

  const nodeInfo = await callFigmaTool('get_node_info', { nodeId: componentSet.id })
  if (nodeInfo.error) {
    onDetail(`${componentSet.key}: get_node_info failed -- ${nodeInfo.error}`)
    return { applied: false, variantsFailed: 1 }
  }

  const result = nodeInfo.result as Record<string, unknown> | undefined
  const children = (result?.['children'] ?? []) as Array<Record<string, unknown>>

  if (children.length === 0) {
    onDetail(`${componentSet.key}: no variant children found`)
    return { applied: false, variantsFailed: 1 }
  }

  let variantsFailed = 0

  for (const child of children) {
    const childId = String(child['id'] ?? '')
    const childName = String(child['name'] ?? '')
    if (!childId) continue

    const state = resolveVariantState(childName)
    if (recipe.unsupportedStates.includes(state)) continue

    const recipeToken = state === 'default'
      ? recipe.baseState.token
      : recipe.stateOverrides[state]?.token

    const aliasKey = recipeToken ?? `treatment/soft/${recipe.surfaceRole}/elevation/${state}`
    const elevationKey = resolveElevationToken(aliasKey)

    if (recipe.removeEffectWhenZero && elevationKey === 'elevation-0') continue

    const shadowOk = await applyDropShadowBaseline(callFigmaTool, childId, elevationKey)
    if (!shadowOk) {
      onDetail(`${componentSet.key}/${childName}: set_effects failed`)
      variantsFailed++
      continue
    }

    const bindResult = await bindElevationProperties(callFigmaTool, childId, elevationKey, variableRegistry)
    if (bindResult.failed > 0) {
      onDetail(`${componentSet.key}/${childName}: ${bindResult.bound}/5 bindings succeeded, ${bindResult.failed} failed`)
      variantsFailed++
    }
  }

  const status = variantsFailed === 0 ? 'OK' : `${variantsFailed} variant(s) had binding issues`
  onDetail(`${componentSet.key}: applied to ${children.length} variants (${status})`)
  return { applied: true, variantsFailed }
}

// ── Builder Interface ─────────────────────────────────────────────

function buildKeyToRole(): Record<string, SurfaceRole> {
  const map: Record<string, SurfaceRole> = {}
  for (const recipe of Object.values(RECIPE_MAP)) {
    for (const key of recipe.appliesTo) {
      map[key] = recipe.surfaceRole
    }
  }
  return map
}

const softBuilder: TreatmentBuilder = {
  keyToRole: buildKeyToRole(),
  isSkipped: (role) => RECIPE_MAP[role].baseState.action === 'skip',
  applyToComponent: applyRecipeToComponent,
}

// ── Entry Point ───────────────────────────────────────────────────

export async function applySoft(
  callFigmaTool: CallFigmaTool,
  onProgress?: (message: string) => void,
  options?: { readonly allowedKeys?: ReadonlySet<string> },
): Promise<TreatmentResult> {
  return runTreatment(callFigmaTool, 'soft', softBuilder, onProgress, options?.allowedKeys)
}
