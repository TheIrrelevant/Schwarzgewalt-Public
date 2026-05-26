/**
 * @file Tests for executing the Step 3 iconography schematic via use_figma
 * @module engine/step3/execute-iconography-schematic.test
 * @category test
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change updated to use_figma pattern -- single script execution
 */

import { describe, expect, it } from 'vitest'
import { executeIconographySchematic } from './execute-iconography-schematic'
import { buildIconographySchematicSpec } from './schematic-iconography'
import type { DesignVariableMap } from '../../../types/variables'

const variables: DesignVariableMap = {
  'icon-lg': { $type: 'number', $value: 24 },
  'icon-stroke-bold': { $type: 'number', $value: 2 },
  'color-light': { $type: 'color', $value: '#ffffff' },
  'color-dark': { $type: 'color', $value: '#000000' },
  'neutral-500': { $type: 'color', $value: '#999999' },
  outline: { $type: 'color', $value: '#dddddd' },
}

describe('executeIconographySchematic', () => {
  it('generates and executes a use_figma script for the iconography schematic', async () => {
    const spec = buildIconographySchematicSpec()
    const calls: Array<{ tool: string }> = []

    const callFigmaTool = async (tool: string, _params?: Record<string, unknown>) => {
      calls.push({ tool })
      return {
        ok: true,
        result: { pageId: 'page-1', frameId: 'frame-1', createdNodes: 50, placedIcons: 6, fallbackLabels: 3 },
      }
    }

    const result = await executeIconographySchematic(spec, variables, callFigmaTool)
    expect(result.pageId).toBe('page-1')
    expect(result.frameId).toBe('frame-1')
    expect(result.createdNodes).toBe(50)
    expect(result.placedIcons).toBe(6)
    expect(result.fallbackLabels).toBe(3)
    expect(calls[0].tool).toBe('use_figma')
  })

  it('propagates use_figma script errors', async () => {
    const spec = buildIconographySchematicSpec()

    const callFigmaTool = async () => ({
      error: 'Script execution failed',
    })

    await expect(executeIconographySchematic(spec, variables, callFigmaTool)).rejects.toThrow(
      'Script execution failed',
    )
  })
})
