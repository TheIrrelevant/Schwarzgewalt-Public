/**
 * @file Orchestrator allowedKeys scope-filter contract
 * @module engine/Style/Treatment/orchestrator.scope.test
 * @category test
 */

import { describe, it, expect, vi } from 'vitest'
import { runTreatment } from './orchestrator'
import type { TreatmentBuilder } from './orchestrator'
import type { CallFigmaTool } from './types'

const FAKE_SETS = [
  { id: 'cs:1', name: 'Button' },
  { id: 'cs:2', name: 'Card' },
  { id: 'cs:3', name: 'Avatar' },
]

function makeCallFigmaTool(): CallFigmaTool {
  // Minimal stub: assets/info returns sets; variables/get returns one variable so
  // the variable-registry preflight passes.
  return (async (tool: string, _params?: Record<string, unknown>) => {
    if (tool === 'use_figma') {
      return { ok: true, result: FAKE_SETS }
    }
    if (tool === 'get_local_variables') {
      return {
        ok: true,
        result: [{ id: 'v:1', name: 'color/neutral/100' }],
      }
    }
    return { ok: true, result: {} }
  }) as unknown as CallFigmaTool
}

function makeBuilder(): TreatmentBuilder {
  return {
    keyToRole: { button: 'control', card: 'contained', avatar: 'control' },
    isSkipped: () => false,
    applyToComponent: vi.fn(async () => ({ applied: true, variantsFailed: 0 })),
  }
}

describe('runTreatment scope filter', () => {
  it('applies to every set when allowedKeys is undefined', async () => {
    const builder = makeBuilder()
    const result = await runTreatment(makeCallFigmaTool(), 'test', builder)
    expect(result.applied).toBe(3)
    expect(result.skipped).toBe(0)
    expect(builder.applyToComponent).toHaveBeenCalledTimes(3)
  })

  it('skips sets outside allowedKeys', async () => {
    const builder = makeBuilder()
    const result = await runTreatment(
      makeCallFigmaTool(),
      'test',
      builder,
      undefined,
      new Set(['button']),
    )
    expect(result.applied).toBe(1)
    expect(result.skipped).toBe(2)
    expect(builder.applyToComponent).toHaveBeenCalledTimes(1)
  })

  it('treats empty allowedKeys as no scope (applies to all)', async () => {
    const builder = makeBuilder()
    const result = await runTreatment(
      makeCallFigmaTool(),
      'test',
      builder,
      undefined,
      new Set<string>(),
    )
    expect(result.applied).toBe(3)
    expect(builder.applyToComponent).toHaveBeenCalledTimes(3)
  })
})
