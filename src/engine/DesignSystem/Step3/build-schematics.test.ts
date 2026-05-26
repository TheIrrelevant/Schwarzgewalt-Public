/**
 * @file Tests for the Step 3 schematic orchestration scaffold
 * @module engine/step3/build-schematics.test
 * @category test
 */

import { describe, expect, it } from 'vitest'
import { buildStep3ExecutionPlan } from './build-schematics'
import { INITIAL_WIZARD_STATE } from '../../../types/wizard'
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
  'elevation-0': { $type: 'shadow', $value: { offsetX: 0, offsetY: 0, blur: 0, spread: 0, color: 'transparent' } },
  'elevation-1': { $type: 'shadow', $value: { offsetX: 0, offsetY: 2, blur: 4, spread: 0, color: '#00000026' } },
  'elevation-2': { $type: 'shadow', $value: { offsetX: 0, offsetY: 4, blur: 8, spread: 0, color: '#00000033' } },
  'elevation-3': { $type: 'shadow', $value: { offsetX: 0, offsetY: 6, blur: 12, spread: 0, color: '#00000040' } },
  'elevation-4': { $type: 'shadow', $value: { offsetX: 0, offsetY: 8, blur: 24, spread: 0, color: '#0000004D' } },
  'elevation-5': { $type: 'shadow', $value: { offsetX: 0, offsetY: 12, blur: 32, spread: 0, color: '#00000059' } },
  'grid-columns': { $type: 'number', $value: 12 },
  'grid-gutter': { $type: 'number', $value: 24 },
  'grid-margin': { $type: 'number', $value: 16 },
  'breakpoint-md': { $type: 'number', $value: 768 },
  'breakpoint-lg': { $type: 'number', $value: 1024 },
  'breakpoint-xl': { $type: 'number', $value: 1280 },
  'space-1': { $type: 'number', $value: 4 },
  'space-2': { $type: 'number', $value: 8 },
  'space-3': { $type: 'number', $value: 12 },
  'space-4': { $type: 'number', $value: 16 },
  'space-5': { $type: 'number', $value: 20 },
  'space-6': { $type: 'number', $value: 24 },
  'space-7': { $type: 'number', $value: 32 },
  'space-8': { $type: 'number', $value: 40 },
  'space-9': { $type: 'number', $value: 48 },
}

describe('buildStep3ExecutionPlan', () => {
  it('creates the Step 3 plan around the fixed color, typography, elevation, iconography, grid, and indentation schematics', () => {
    const result = buildStep3ExecutionPlan(INITIAL_WIZARD_STATE, variables)

    expect(result.color.frameName).toBe('Color System Schematic')
    expect(result.typography.frameName).toBe('Typography Schematic')
    expect(result.elevation.frameName).toBe('Elevation Schematic')
    expect(result.iconography.frameName).toBe('Iconography Schematic')
    expect(result.grid.frameName).toBe('Grid System Schematic')
    expect(result.indentation.frameName).toBe('Indentation Schematic')
    expect(result.plan.steps).toHaveLength(6)
    expect(result.plan.steps[0]?.id).toBe('step3-color-schematic')
    expect(result.plan.steps[1]?.id).toBe('step3-typography-schematic')
    expect(result.plan.steps[2]?.id).toBe('step3-elevation-schematic')
    expect(result.plan.steps[3]?.id).toBe('step3-iconography-schematic')
    expect(result.plan.steps[4]?.id).toBe('step3-grid-schematic')
    expect(result.plan.steps[5]?.id).toBe('step3-indentation-schematic')
    expect(result.plan.steps[0]?.dependencies).toEqual([
      'step2-system-variables',
      'step2-component-aliases',
      'step2-text-styles',
    ])
    expect(result.plan.steps[1]?.dependencies).toEqual([
      'step2-system-variables',
      'step2-text-styles',
    ])
    expect(result.plan.steps[2]?.dependencies).toEqual([
      'step2-system-variables',
      'step2-text-styles',
    ])
    expect(result.plan.steps[3]?.dependencies).toEqual([
      'step2-system-variables',
      'step2-text-styles',
    ])
    expect(result.plan.steps[4]?.dependencies).toEqual([
      'step2-system-variables',
      'step2-text-styles',
    ])
    expect(result.plan.steps[5]?.dependencies).toEqual([
      'step2-system-variables',
    ])
    expect(result.plan.totalEstimatedTokens).toBeGreaterThan(0)
  })
})
