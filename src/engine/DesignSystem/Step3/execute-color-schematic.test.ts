/**
 * @file Tests for executing the Step 3 color schematic via use_figma
 * @module engine/step3/execute-color-schematic.test
 * @category test
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change updated to use_figma pattern -- single script execution
 */

import { describe, expect, it } from 'vitest'
import { executeColorSchematic } from './execute-color-schematic'
import { buildColorSchematicSpec } from './schematic-color'
import type { DesignVariableMap } from '../../../types/variables'

const variables: DesignVariableMap = {
  'neutral-50': { $type: 'color', $value: '#ffffff' },
  'neutral-100': { $type: 'color', $value: '#f5f5f5' },
  'neutral-500': { $type: 'color', $value: '#999999' },
  'neutral-900': { $type: 'color', $value: '#111111' },
  'primary-50': { $type: 'color', $value: '#eeeeee' },
  'primary-500': { $type: 'color', $value: '#222121' },
  'secondary-500': { $type: 'color', $value: '#f9feff' },
  'accent-500': { $type: 'color', $value: '#e2e7e9' },
  'success-500': { $type: 'color', $value: '#45a16b' },
  'warning-500': { $type: 'color', $value: '#b69554' },
  'error-500': { $type: 'color', $value: '#b65454' },
  'info-500': { $type: 'color', $value: '#4d80b3' },
  outline: { $type: 'color', $value: '#dddddd' },
  'color-light': { $type: 'color', $value: '#ffffff' },
  'color-dark': { $type: 'color', $value: '#000000' },
}

describe('executeColorSchematic', () => {
  it('generates and executes a use_figma script for the color schematic', async () => {
    const spec = buildColorSchematicSpec(variables)
    const calls: Array<{ tool: string }> = []

    const callFigmaTool = async (tool: string, _params?: Record<string, unknown>) => {
      calls.push({ tool })
      return {
        ok: true,
        result: { pageId: 'page-1', frameId: 'frame-1', createdNodes: 55 },
      }
    }

    const result = await executeColorSchematic(spec, variables, callFigmaTool)
    expect(result.pageId).toBe('page-1')
    expect(result.frameId).toBe('frame-1')
    expect(result.createdNodes).toBe(55)
    expect(calls[0].tool).toBe('use_figma')
  })

  it('propagates use_figma script errors', async () => {
    const spec = buildColorSchematicSpec(variables)

    const callFigmaTool = async () => ({
      error: 'Variable not found: color-dark (color/utility/dark)',
    })

    await expect(executeColorSchematic(spec, variables, callFigmaTool)).rejects.toThrow(
      'Variable not found',
    )
  })
})
