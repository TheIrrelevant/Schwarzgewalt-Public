/**
 * @file Tests for executing the Step 3 indentation schematic via use_figma
 * @module engine/step3/execute-indentation-schematic.test
 * @category test
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change updated to use_figma pattern -- single script execution
 */

import { describe, expect, it } from 'vitest'
import { buildIndentationSchematicSpec } from './schematic-indentation'
import { executeIndentationSchematic } from './execute-indentation-schematic'
import type { DesignVariableMap } from '../../../types/variables'
import type { WizardState } from '../../../types/wizard'
import { INITIAL_WIZARD_STATE } from '../../../types/wizard'

const variables: DesignVariableMap = {
  'space-1': { $type: 'number', $value: 4 },
  'space-2': { $type: 'number', $value: 8 },
  'space-3': { $type: 'number', $value: 12 },
  'space-4': { $type: 'number', $value: 16 },
  'space-5': { $type: 'number', $value: 20 },
  'space-6': { $type: 'number', $value: 24 },
  'space-7': { $type: 'number', $value: 32 },
  'space-8': { $type: 'number', $value: 40 },
  'space-9': { $type: 'number', $value: 48 },
  'color-light': { $type: 'color', $value: '#ffffff' },
  'color-dark': { $type: 'color', $value: '#000000' },
  outline: { $type: 'color', $value: '#e2e7e9' },
}

describe('executeIndentationSchematic', () => {
  it('generates and executes a use_figma script for the indentation schematic', async () => {
    const state: WizardState = {
      ...INITIAL_WIZARD_STATE,
      spacing: {
        ...INITIAL_WIZARD_STATE.spacing,
        baseUnit: 4,
      },
    }
    const spec = buildIndentationSchematicSpec(state, variables)
    const calls: Array<{ tool: string }> = []

    const callFigmaTool = async (tool: string, _params?: Record<string, unknown>) => {
      calls.push({ tool })
      return {
        ok: true,
        result: { pageId: 'page-1', frameId: 'frame-1', createdNodes: 38 },
      }
    }

    const result = await executeIndentationSchematic(spec, variables, callFigmaTool)
    expect(result.pageId).toBe('page-1')
    expect(result.frameId).toBe('frame-1')
    expect(result.createdNodes).toBe(38)
    expect(calls[0].tool).toBe('use_figma')
  })

  it('propagates use_figma script errors', async () => {
    const state: WizardState = {
      ...INITIAL_WIZARD_STATE,
      spacing: {
        ...INITIAL_WIZARD_STATE.spacing,
        baseUnit: 4,
      },
    }
    const spec = buildIndentationSchematicSpec(state, variables)

    const callFigmaTool = async () => ({
      error: 'Script execution failed',
    })

    await expect(executeIndentationSchematic(spec, variables, callFigmaTool)).rejects.toThrow(
      'Script execution failed',
    )
  })
})
