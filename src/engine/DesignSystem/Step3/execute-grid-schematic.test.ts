/**
 * @file Tests for executing the Step 3 grid schematic via use_figma
 * @module engine/step3/execute-grid-schematic.test
 * @category test
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change updated to use_figma pattern -- single script execution
 */

import { describe, expect, it } from 'vitest'
import { executeGridSchematic } from './execute-grid-schematic'
import { buildGridSchematicSpec } from './schematic-grid'
import type { DesignVariableMap } from '../../../types/variables'

const variables: DesignVariableMap = {
  'grid-columns': { $type: 'number', $value: 12 },
  'grid-gutter': { $type: 'number', $value: 24 },
  'grid-margin': { $type: 'number', $value: 16 },
  'breakpoint-md': { $type: 'number', $value: 768 },
  'breakpoint-lg': { $type: 'number', $value: 1024 },
  'breakpoint-xl': { $type: 'number', $value: 1280 },
  'color-light': { $type: 'color', $value: '#ffffff' },
  'color-dark': { $type: 'color', $value: '#000000' },
  'neutral-700': { $type: 'color', $value: '#404040' },
  outline: { $type: 'color', $value: '#dddddd' },
}

describe('executeGridSchematic', () => {
  it('generates and executes a use_figma script for the grid schematic', async () => {
    const spec = buildGridSchematicSpec(variables)
    const calls: Array<{ tool: string }> = []

    const callFigmaTool = async (tool: string, _params?: Record<string, unknown>) => {
      calls.push({ tool })
      return {
        ok: true,
        result: { pageId: 'page-1', frameId: 'frame-1', createdNodes: 65 },
      }
    }

    const result = await executeGridSchematic(spec, variables, callFigmaTool)
    expect(result.pageId).toBe('page-1')
    expect(result.frameId).toBe('frame-1')
    expect(result.createdNodes).toBe(65)
    expect(calls[0].tool).toBe('use_figma')
  })

  it('propagates use_figma script errors', async () => {
    const spec = buildGridSchematicSpec(variables)

    const callFigmaTool = async () => ({
      error: 'Script execution failed',
    })

    await expect(executeGridSchematic(spec, variables, callFigmaTool)).rejects.toThrow(
      'Script execution failed',
    )
  })
})
