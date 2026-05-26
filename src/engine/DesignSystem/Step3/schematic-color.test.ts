/**
 * @file Tests for fixed-layout color schematic specification building
 * @module engine/step3/schematic-color.test
 * @category test
 */

import { describe, expect, it } from 'vitest'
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
}

describe('buildColorSchematicSpec', () => {
  it('keeps the documentation section order fixed while filtering by available tokens', () => {
    const spec = buildColorSchematicSpec(variables)

    expect(spec.pageName).toBe('01 — Color Palette')
    expect(spec.familySections.map((section) => section.id)).toEqual([
      'neutrals',
      'primary-secondary',
      'supporting',
    ])
    expect(spec.familySections[0]?.families[0]?.swatches.map((swatch) => swatch.token)).toEqual([
      'neutral-50',
      'neutral-100',
      'neutral-500',
      'neutral-900',
    ])
  })

  it('derives gradients and semantic borders from token names rather than hardcoded hex values', () => {
    const spec = buildColorSchematicSpec(variables)

    expect(spec.gradientSection.gradients).toEqual([
      { label: 'Primary -> Secondary', fromToken: 'primary-500', toToken: 'secondary-500' },
      { label: 'Primary -> Accent', fromToken: 'primary-500', toToken: 'accent-500' },
      { label: 'Primary -> Success', fromToken: 'primary-500', toToken: 'success-500' },
      { label: 'Primary -> Warning', fromToken: 'primary-500', toToken: 'warning-500' },
      { label: 'Primary -> Error', fromToken: 'primary-500', toToken: 'error-500' },
      { label: 'Primary -> Info', fromToken: 'primary-500', toToken: 'info-500' },
    ])
    expect(spec.borderSection.semantic.map((item) => item.token)).toEqual([
      'success-500',
      'warning-500',
      'error-500',
      'info-500',
    ])
  })
})
