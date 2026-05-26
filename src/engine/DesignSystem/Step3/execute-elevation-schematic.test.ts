/**
 * @file Tests for executing the Step 3 elevation schematic via use_figma
 * @module engine/step3/execute-elevation-schematic.test
 * @category test
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change updated to use_figma pattern -- single script execution
 */

import { describe, expect, it } from 'vitest'
import { executeElevationSchematic } from './execute-elevation-schematic'
import { buildElevationSchematicSpec } from './schematic-elevation'
import type { DesignVariableMap } from '../../../types/variables'

const variables: DesignVariableMap = {
  'elevation-0': { $type: 'shadow', $value: { offsetX: 0, offsetY: 0, blur: 0, spread: 0, color: 'transparent' } },
  'elevation-1': { $type: 'shadow', $value: { offsetX: 0, offsetY: 2, blur: 4, spread: 0, color: '#00000026' } },
  'elevation-2': { $type: 'shadow', $value: { offsetX: 0, offsetY: 4, blur: 8, spread: 0, color: '#00000033' } },
  'elevation-3': { $type: 'shadow', $value: { offsetX: 0, offsetY: 6, blur: 12, spread: 0, color: '#00000040' } },
  'elevation-4': { $type: 'shadow', $value: { offsetX: 0, offsetY: 8, blur: 24, spread: 0, color: '#0000004D' } },
  'elevation-5': { $type: 'shadow', $value: { offsetX: 0, offsetY: 12, blur: 32, spread: 0, color: '#00000059' } },
  'color-light': { $type: 'color', $value: '#ffffff' },
  'color-dark': { $type: 'color', $value: '#000000' },
  outline: { $type: 'color', $value: '#dddddd' },
}

describe('executeElevationSchematic', () => {
  it('generates and executes a use_figma script for the elevation schematic', async () => {
    const spec = buildElevationSchematicSpec(variables)
    const calls: Array<{ tool: string }> = []

    const callFigmaTool = async (tool: string, _params?: Record<string, unknown>) => {
      calls.push({ tool })
      return {
        ok: true,
        result: { pageId: 'page-1', frameId: 'frame-1', createdNodes: 42 },
      }
    }

    const result = await executeElevationSchematic(spec, variables, callFigmaTool)
    expect(result.pageId).toBe('page-1')
    expect(result.frameId).toBe('frame-1')
    expect(result.createdNodes).toBe(42)
    expect(calls[0].tool).toBe('use_figma')
  })

  it('propagates use_figma script errors', async () => {
    const spec = buildElevationSchematicSpec(variables)

    const callFigmaTool = async () => ({
      error: 'Script execution failed',
    })

    await expect(executeElevationSchematic(spec, variables, callFigmaTool)).rejects.toThrow(
      'Script execution failed',
    )
  })
})
