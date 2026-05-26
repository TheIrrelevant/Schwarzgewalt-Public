/**
 * @file Generic treatment orchestration loop (Phase 1-4)
 * @module engine/Style/Treatment/orchestrator
 * @category engine
 * @depends engine/Style/Treatment/variable-registry
 * @depends engine/Style/Treatment/component-discovery
 */

import type { CallFigmaTool } from './types'
import type { TreatmentResult } from './types'
import type { ComponentSetInfo } from './component-discovery'
import { fetchVariableRegistry } from './variable-registry'
import { discoverComponentSets } from './component-discovery'

export type SurfaceRole = 'none' | 'inline' | 'control' | 'contained' | 'overlay' | 'persistent'

export interface TreatmentBuilder {
  readonly keyToRole: Record<string, SurfaceRole>
  readonly isSkipped: (role: SurfaceRole) => boolean
  readonly applyToComponent: (
    callFigmaTool: CallFigmaTool,
    componentSet: ComponentSetInfo,
    role: SurfaceRole,
    variableRegistry: Map<string, string>,
    onDetail: (msg: string) => void,
  ) => Promise<{ applied: boolean; variantsFailed: number }>
}

export async function runTreatment(
  callFigmaTool: CallFigmaTool,
  treatmentLabel: string,
  builder: TreatmentBuilder,
  onProgress?: (message: string) => void,
  allowedKeys?: ReadonlySet<string>,
): Promise<TreatmentResult> {
  const report = (msg: string) => onProgress?.(msg)

  // Phase 1: Variable registry
  report('Fetching Figma variable registry...')
  const variableRegistry = await fetchVariableRegistry(callFigmaTool)
  if (variableRegistry.size === 0) {
    return {
      applied: 0, skipped: 0,
      failures: ['No variables found in Figma. Run Design System generation first.'],
      details: [],
    }
  }

  // Phase 2: Discover component sets
  report('Discovering component sets...')
  const componentSets = await discoverComponentSets(callFigmaTool)
  if (componentSets.length === 0) {
    return {
      applied: 0, skipped: 0,
      failures: ['No component sets found in the document.'],
      details: [],
    }
  }

  report(`Found ${componentSets.length} component sets. Applying ${treatmentLabel} treatment...`)

  // Phase 3-4: Apply per component
  let applied = 0
  let skipped = 0
  const failures: string[] = []
  const details: string[] = []

  const scopeActive = allowedKeys !== undefined && allowedKeys.size > 0

  for (const componentSet of componentSets) {
    if (scopeActive && !allowedKeys.has(componentSet.key)) {
      details.push(`${componentSet.key}: skipped (outside selected scope)`)
      skipped++
      continue
    }

    const role = builder.keyToRole[componentSet.key]
    if (!role) {
      details.push(`${componentSet.key}: skipped (not in recipe mapping)`)
      skipped++
      continue
    }

    if (builder.isSkipped(role)) {
      details.push(`${componentSet.key}: skipped (surfaceRole=none)`)
      skipped++
      continue
    }

    report(`Applying to ${componentSet.name}...`)

    const result = await builder.applyToComponent(
      callFigmaTool,
      componentSet,
      role,
      variableRegistry,
      (msg) => details.push(msg),
    )

    if (!result.applied) {
      failures.push(`${componentSet.key}: failed to apply`)
    } else if (result.variantsFailed > 0) {
      failures.push(`${componentSet.key}: ${result.variantsFailed} variant(s) had binding failures`)
      applied++
    } else {
      applied++
    }
  }

  report(`Done: ${applied} applied, ${skipped} skipped, ${failures.length} issues.`)
  return { applied, skipped, failures, details }
}
