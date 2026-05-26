/**
 * @file Unit tests for style preflight Figma state check
 * @module engine/Style/Theme/preflight.test
 * @category test
 */

import { describe, it, expect, vi } from 'vitest'
import { runStylePreflight } from './preflight'
import type { CallFigmaTool, FigmaApiResponse } from './types'

function createMockCallFigmaTool(
  responses: Record<string, FigmaApiResponse>,
): CallFigmaTool {
  return vi.fn(async (tool: string) => responses[tool] ?? { ok: true, result: null })
}

const MOCK_COLOR_VARS = Array.from({ length: 94 }, (_, i) => ({
  id: `var-${i}`,
  name: `color/shade-${i}`,
  resolvedType: 'COLOR',
}))

describe('runStylePreflight', () => {
  it('returns ready=true when all checks pass', async () => {
    const callFigmaTool = createMockCallFigmaTool({
      get_document_info: { ok: true, result: { name: 'Test Doc' } },
      get_local_variable_collections: {
        ok: true,
        result: {
          collections: [
            {
              id: 'col-1',
              name: 'Schwarzgewalt Tokens',
              variableCount: 229,
              modes: [{ name: 'Standard' }],
            },
          ],
        },
      },
      get_local_variables: {
        ok: true,
        result: { variables: MOCK_COLOR_VARS },
      },
    })

    const result = await runStylePreflight(callFigmaTool)

    expect(result.ready).toBe(true)
    expect(result.checks).toHaveLength(4)
    expect(result.checks.every((c) => c.passed)).toBe(true)
    expect(result.collection).toEqual({
      id: 'col-1',
      name: 'Schwarzgewalt Tokens',
      variableCount: 229,
      modes: ['Standard'],
    })
    expect(result.colorVariableCount).toBe(94)
  })

  it('fails early when Figma connection is down', async () => {
    const callFigmaTool = createMockCallFigmaTool({
      get_document_info: { ok: false, error: 'WebSocket closed' },
    })

    const result = await runStylePreflight(callFigmaTool)

    expect(result.ready).toBe(false)
    expect(result.checks).toHaveLength(1)
    expect(result.checks[0].label).toBe('Figma connection')
    expect(result.checks[0].passed).toBe(false)
    expect(result.collection).toBeNull()
  })

  it('fails when token collection is missing', async () => {
    const callFigmaTool = createMockCallFigmaTool({
      get_document_info: { ok: true, result: { name: 'Test Doc' } },
      get_local_variable_collections: {
        ok: true,
        result: { collections: [{ id: 'col-x', name: 'Other Collection', variableCount: 5, modes: [] }] },
      },
    })

    const result = await runStylePreflight(callFigmaTool)

    expect(result.ready).toBe(false)
    expect(result.checks).toHaveLength(2)
    expect(result.checks[1].label).toBe('Variable collection')
    expect(result.checks[1].passed).toBe(false)
  })

  it('fails when too few color variables exist', async () => {
    const fewColors = Array.from({ length: 5 }, (_, i) => ({
      id: `var-${i}`,
      name: `color/shade-${i}`,
      resolvedType: 'COLOR',
    }))

    const callFigmaTool = createMockCallFigmaTool({
      get_document_info: { ok: true, result: { name: 'Test Doc' } },
      get_local_variable_collections: {
        ok: true,
        result: {
          collections: [
            { id: 'col-1', name: 'Schwarzgewalt Tokens', variableCount: 50, modes: [{ name: 'Standard' }] },
          ],
        },
      },
      get_local_variables: {
        ok: true,
        result: { variables: fewColors },
      },
    })

    const result = await runStylePreflight(callFigmaTool)

    expect(result.ready).toBe(false)
    expect(result.colorVariableCount).toBe(5)
    expect(result.checks.find((c) => c.label === 'Color variables')?.passed).toBe(false)
  })

  it('fails when no Standard mode exists', async () => {
    const callFigmaTool = createMockCallFigmaTool({
      get_document_info: { ok: true, result: { name: 'Test Doc' } },
      get_local_variable_collections: {
        ok: true,
        result: {
          collections: [
            { id: 'col-1', name: 'Schwarzgewalt Tokens', variableCount: 229, modes: [{ name: 'Custom' }] },
          ],
        },
      },
      get_local_variables: {
        ok: true,
        result: { variables: MOCK_COLOR_VARS },
      },
    })

    const result = await runStylePreflight(callFigmaTool)

    expect(result.ready).toBe(false)
    expect(result.checks.find((c) => c.label === 'Standard mode')?.passed).toBe(false)
  })

  it('accepts "Mode 1" as Standard mode (Figma default)', async () => {
    const callFigmaTool = createMockCallFigmaTool({
      get_document_info: { ok: true, result: { name: 'Test Doc' } },
      get_local_variable_collections: {
        ok: true,
        result: {
          collections: [
            { id: 'col-1', name: 'Schwarzgewalt Tokens', variableCount: 229, modes: [{ name: 'Mode 1' }] },
          ],
        },
      },
      get_local_variables: {
        ok: true,
        result: { variables: MOCK_COLOR_VARS },
      },
    })

    const result = await runStylePreflight(callFigmaTool)

    expect(result.ready).toBe(true)
    expect(result.checks.find((c) => c.label === 'Standard mode')?.passed).toBe(true)
  })

  it('handles flat array responses for collections and variables', async () => {
    const callFigmaTool = createMockCallFigmaTool({
      get_document_info: { ok: true, result: { name: 'Test Doc' } },
      get_local_variable_collections: {
        ok: true,
        result: [
          { id: 'col-1', name: 'Schwarzgewalt Tokens', variableCount: 229, modes: [{ name: 'Standard' }] },
        ],
      },
      get_local_variables: {
        ok: true,
        result: MOCK_COLOR_VARS,
      },
    })

    const result = await runStylePreflight(callFigmaTool)

    expect(result.ready).toBe(true)
    expect(result.colorVariableCount).toBe(94)
  })
})
