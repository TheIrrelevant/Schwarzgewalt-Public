/**
 * @file Tests for the Tier 0 Step 4 executor
 * @module engine/step4/tier0/execute-tier0.test
 * @category test
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.3 — update for use_figma script generator pattern
 */

import { describe, expect, it } from 'vitest'
import { getComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { executeTier0Component } from './execute-tier0'

describe('executeTier0Component', () => {
  it('sends a single use_figma call for Badge and returns result', async () => {
    const calls: Array<{ tool: string; params?: Record<string, unknown> }> = []

    const callFigmaTool = async (tool: string, params?: Record<string, unknown>) => {
      calls.push({ tool, params })

      if (tool === 'use_figma') {
        const code = (params?.code as string) || ''

        // Verify script contains key Badge patterns
        if (code.includes("combineVariants") && code.includes("'Badge'")) {
          return {
            ok: true,
            result: {
              componentSetId: 'set-badge-1',
              createdNodes: 54,
            },
          }
        }

        return { ok: true, result: { componentSetId: 'set-unknown', createdNodes: 0 } }
      }

      return { ok: true, result: { id: 'node-1' } }
    }

    const anatomy = getComponentAnatomy('badge')!
    const result = await executeTier0Component('page-badge', anatomy, callFigmaTool)

    // Result comes from use_figma response
    expect(result.componentSetId).toBe('set-badge-1')
    expect(result.createdNodes).toBe(54)

    // Single use_figma call — no sequential bridge calls
    const useFigmaCalls = calls.filter((c) => c.tool === 'use_figma')
    expect(useFigmaCalls).toHaveLength(1)

    // Script contains correct component name
    const script = useFigmaCalls[0]?.params?.code as string
    expect(script).toContain("'Badge'")
    expect(script).toContain('combineVariants')
    expect(script).toContain('json.safe')

    // No old bridge calls
    expect(calls.some((c) => c.tool === 'create_page')).toBe(false)
    expect(calls.some((c) => c.tool === 'get_local_variables')).toBe(false)
    expect(calls.some((c) => c.tool === 'bind_variable')).toBe(false)
  })

  it('throws for unknown component keys', async () => {
    const callFigmaTool = async () => ({ ok: true, result: {} })
    const fakeAnatomy = { componentKey: 'nonexistent', componentName: 'Nope' } as never

    await expect(executeTier0Component('page-1', fakeAnatomy, callFigmaTool))
      .rejects.toThrow('Unknown tier-0 component')
  })
})
