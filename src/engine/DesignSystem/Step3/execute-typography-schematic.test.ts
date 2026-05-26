/**
 * @file Tests for executing the Step 3 typography schematic via use_figma
 * @module engine/step3/execute-typography-schematic.test
 * @category test
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change updated to use_figma pattern -- single script execution
 */

import { describe, expect, it } from 'vitest'
import { executeTypographySchematic } from './execute-typography-schematic'
import { buildTypographySchematicSpec } from './schematic-typography'
import { INITIAL_WIZARD_STATE } from '../../../types/wizard'
import type { DesignVariableMap } from '../../../types/variables'

const variables: DesignVariableMap = {
  'color-light': { $type: 'color', $value: '#ffffff' },
  'color-dark': { $type: 'color', $value: '#000000' },
  outline: { $type: 'color', $value: '#dddddd' },
}

describe('executeTypographySchematic', () => {
  it('generates and executes a use_figma script for the typography schematic', async () => {
    const spec = buildTypographySchematicSpec(INITIAL_WIZARD_STATE)
    const calls: Array<{ tool: string }> = []

    const callFigmaTool = async (tool: string, _params?: Record<string, unknown>) => {
      calls.push({ tool })
      return {
        ok: true,
        result: { pageId: 'page-1', frameId: 'frame-1', createdNodes: 48 },
      }
    }

    const result = await executeTypographySchematic(spec, variables, callFigmaTool)
    expect(result.pageId).toBe('page-1')
    expect(result.frameId).toBe('frame-1')
    expect(result.createdNodes).toBe(48)
    expect(calls[0].tool).toBe('use_figma')
  })

  it('propagates use_figma script errors', async () => {
    const spec = buildTypographySchematicSpec(INITIAL_WIZARD_STATE)

    const callFigmaTool = async () => ({
      error: 'Script execution failed',
    })

    await expect(executeTypographySchematic(spec, variables, callFigmaTool)).rejects.toThrow(
      'Script execution failed',
    )
  })
})
