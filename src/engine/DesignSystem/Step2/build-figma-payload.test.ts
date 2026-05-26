/**
 * @file Tests for Step 2 Figma payload grouping and import naming
 * @module engine/step2/build-figma-payload.test
 * @category test
 */

import { describe, expect, it } from 'vitest'
import { buildStep2ExecutionPlan, buildSystemImportJson } from './build-figma-payload'
import type { DesignVariableMap } from '../../../types/variables'
import { INITIAL_WIZARD_STATE } from '../../../types/wizard'

describe('buildSystemImportJson', () => {
  it('builds grouped Figma variable paths for non-color token categories', () => {
    const variables: DesignVariableMap = {
      'space-4': { $type: 'number', $value: 32, $extensions: { schwarzgewalt: { category: 'spacing' } } },
      'corner-md': { $type: 'number', $value: 8, $extensions: { schwarzgewalt: { category: 'shape' } } },
      'font-size-sm': { $type: 'number', $value: 14, $extensions: { schwarzgewalt: { category: 'typography' } } },
    }

    const json = buildSystemImportJson(variables)

    expect(json).toHaveProperty('spacing/space/4')
    expect(json).toHaveProperty('shape/corner/md')
    expect(json).toHaveProperty('typography/size/sm')
  })

  it('builds grouped Figma variable paths for color scales', () => {
    const variables: DesignVariableMap = {
      'primary-500': { $type: 'color', $value: '#000000', $extensions: { schwarzgewalt: { category: 'color' } } },
      background: { $type: 'color', $value: '#ffffff', $extensions: { schwarzgewalt: { category: 'color' } } },
    }

    const json = buildSystemImportJson(variables)

    expect(json).toHaveProperty('color/primary/500')
    expect(json).toHaveProperty('color/utility/background')
  })

  it('expands shadow composites into effect field variables for Figma import', () => {
    const variables: DesignVariableMap = {
      'elevation-5': {
        $type: 'shadow',
        $value: {
          offsetX: 0,
          offsetY: 12,
          blur: 32,
          spread: 0,
          color: '#00000059',
        },
        $extensions: { schwarzgewalt: { category: 'elevation' } },
      },
    }

    const json = buildSystemImportJson(variables)

    expect(json).toHaveProperty('elevation/5/offset-x')
    expect(json).toHaveProperty('elevation/5/offset-y')
    expect(json).toHaveProperty('elevation/5/blur')
    expect(json).toHaveProperty('elevation/5/spread')
    expect(json).toHaveProperty('elevation/5/color')
  })

  it('builds only global typography text styles in the step 2 payload', () => {
    const { payload, plan } = buildStep2ExecutionPlan({
      ...INITIAL_WIZARD_STATE,
      selectedComponents: ['badge'],
    })

    expect(payload.textStyleCalls.some((call) => (call.params as { name?: string }).name === 'H1 Headline')).toBe(true)
    expect(payload.textStyleCalls.some((call) => (call.params as { name?: string }).name === 'B1 Regular')).toBe(true)
    expect(payload.textStyleCalls.some((call) => (call.params as { name?: string }).name === 'L1 Medium')).toBe(true)
    expect(payload.textStyleCalls.filter((call) => (call.params as { name?: string }).name === 'Button Medium')).toHaveLength(1)
    expect(payload.textStyleCalls.some((call) => String((call.params as { name?: string }).name).includes('/'))).toBe(false)
    expect(payload.textStyleCalls).toHaveLength(20)
    expect(payload.aliasTokens.length).toBeGreaterThan(0)
    expect(payload.aliasTokens.some((token) => token.name.startsWith('badge/'))).toBe(true)
    expect(plan.steps.find((step) => step.id === 'step2-component-aliases')?.enabled).toBe(true)
    expect(plan.steps.find((step) => step.id === 'step2-text-styles')?.title).toBe('Create Typography System Styles')
  })
})
