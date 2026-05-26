/**
 * @file Unit tests for Figma theme mode injection
 * @module engine/Style/Theme/inject-theme-modes.test
 * @category test
 */

import { describe, it, expect, vi } from 'vitest'
import { injectThemeModes } from './inject-theme-modes'
import type { CallFigmaTool, FigmaApiResponse, ShadeOverride } from './types'

function createTrackingMock(responses?: Record<string, FigmaApiResponse>) {
  const calls: Array<{ tool: string; params?: Record<string, unknown> }> = []
  const callFigmaTool: CallFigmaTool = vi.fn(async (tool: string, params?: Record<string, unknown>) => {
    calls.push({ tool, params })
    if (responses?.[tool]) return responses[tool]

    // Default: create_mode returns a modeId
    if (tool === 'variables_create_mode') {
      const modeName = (params?.modeName as string) ?? 'Unknown'
      return { ok: true, result: { modeId: `mode-${modeName.toLowerCase()}` } }
    }
    // get_local_variables returns variables matching overrides
    if (tool === 'get_local_variables') {
      return {
        ok: true,
        result: {
          variables: [
            { id: 'var-p50', name: 'color/primary/50', resolvedType: 'COLOR' },
            { id: 'var-p100', name: 'color/primary/100', resolvedType: 'COLOR' },
            { id: 'var-p500', name: 'color/primary/500', resolvedType: 'COLOR' },
          ],
        },
      }
    }
    if (tool === 'set_variable_value') {
      return { ok: true }
    }
    return { ok: true, result: null }
  })

  return { callFigmaTool, calls }
}

const MOCK_OVERRIDES: ShadeOverride[] = [
  { tokenName: 'primary-50', standardHex: '#F5F5FE', lightHex: '#F5F5FE', darkHex: '#C2C3F9' },
  { tokenName: 'primary-100', standardHex: '#E0E0FC', lightHex: '#F5F5FE', darkHex: '#A3A5F5' },
  { tokenName: 'primary-500', standardHex: '#6366F1', lightHex: '#A3A5F5', darkHex: '#404299' },
]

describe('injectThemeModes', () => {
  it('creates Light and Dark modes in the collection', async () => {
    const { callFigmaTool, calls } = createTrackingMock()

    await injectThemeModes({
      callFigmaTool,
      collectionId: 'col-1',
      overrides: MOCK_OVERRIDES,
      skippedConstants: ['color-dark', 'color-light'],
    })

    const createModeCalls = calls.filter((c) => c.tool === 'variables_create_mode')
    expect(createModeCalls).toHaveLength(2)
    expect(createModeCalls[0].params?.modeName).toBe('Light')
    expect(createModeCalls[1].params?.modeName).toBe('Dark')
  })

  it('sets variable values for each mode', async () => {
    const { callFigmaTool, calls } = createTrackingMock()

    const result = await injectThemeModes({
      callFigmaTool,
      collectionId: 'col-1',
      overrides: MOCK_OVERRIDES,
      skippedConstants: [],
    })

    const setCalls = calls.filter((c) => c.tool === 'set_variable_value')
    // 3 overrides x 2 modes = 6 set_variable_value calls
    expect(setCalls).toHaveLength(6)
    expect(result.overridesApplied).toBe(6)
  })

  it('matches overrides to Figma variables by token name suffix', async () => {
    const { callFigmaTool, calls } = createTrackingMock()

    await injectThemeModes({
      callFigmaTool,
      collectionId: 'col-1',
      overrides: MOCK_OVERRIDES,
      skippedConstants: [],
    })

    const setCalls = calls.filter((c) => c.tool === 'set_variable_value')
    // primary-500 should resolve to var-p500
    const p500Light = setCalls.find(
      (c) => c.params?.variableId === 'var-p500' && c.params?.modeId === 'mode-light',
    )
    expect(p500Light).toBeDefined()
    expect(p500Light!.params?.value).toBe('#A3A5F5')

    const p500Dark = setCalls.find(
      (c) => c.params?.variableId === 'var-p500' && c.params?.modeId === 'mode-dark',
    )
    expect(p500Dark).toBeDefined()
    expect(p500Dark!.params?.value).toBe('#404299')
  })

  it('returns created mode names', async () => {
    const { callFigmaTool } = createTrackingMock()

    const result = await injectThemeModes({
      callFigmaTool,
      collectionId: 'col-1',
      overrides: MOCK_OVERRIDES,
      skippedConstants: ['color-dark'],
    })

    expect(result.createdModes).toEqual(['Light', 'Dark'])
    expect(result.skippedConstants).toEqual(['color-dark'])
  })

  it('records failures without stopping', async () => {
    const { callFigmaTool } = createTrackingMock({
      set_variable_value: { ok: false, error: 'Variable not found' },
    })

    const result = await injectThemeModes({
      callFigmaTool,
      collectionId: 'col-1',
      overrides: MOCK_OVERRIDES,
      skippedConstants: [],
    })

    expect(result.failures.length).toBeGreaterThan(0)
    expect(result.overridesApplied).toBe(0)
  })

  it('returns empty result for empty overrides', async () => {
    const { callFigmaTool, calls } = createTrackingMock()

    const result = await injectThemeModes({
      callFigmaTool,
      collectionId: 'col-1',
      overrides: [],
      skippedConstants: [],
    })

    expect(result.createdModes).toEqual(['Light', 'Dark'])
    expect(result.overridesApplied).toBe(0)
    // Should still create modes even with no overrides
    const createModeCalls = calls.filter((c) => c.tool === 'variables_create_mode')
    expect(createModeCalls).toHaveLength(2)
  })
})
