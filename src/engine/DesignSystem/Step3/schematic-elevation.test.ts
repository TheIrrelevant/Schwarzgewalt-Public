/**
 * @file Tests for the fixed-layout Step 3 elevation schematic spec
 * @module engine/step3/schematic-elevation.test
 * @category test
 * @last-updated 2026-03-08T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added elevation schematic spec coverage
 */

import { describe, expect, it } from 'vitest'
import { buildElevationSchematicSpec } from './schematic-elevation'
import type { DesignVariableMap } from '../../../types/variables'

const variables: DesignVariableMap = {
  'elevation-0': { $type: 'shadow', $value: { offsetX: 0, offsetY: 0, blur: 0, spread: 0, color: 'transparent' } },
  'elevation-1': { $type: 'shadow', $value: { offsetX: 0, offsetY: 2, blur: 4, spread: 0, color: '#00000026' } },
  'elevation-2': { $type: 'shadow', $value: { offsetX: 0, offsetY: 4, blur: 8, spread: 0, color: '#00000033' } },
  'elevation-3': { $type: 'shadow', $value: { offsetX: 0, offsetY: 6, blur: 12, spread: 0, color: '#00000040' } },
  'elevation-4': { $type: 'shadow', $value: { offsetX: 0, offsetY: 8, blur: 24, spread: 0, color: '#0000004D' } },
  'elevation-5': { $type: 'shadow', $value: { offsetX: 0, offsetY: 12, blur: 32, spread: 0, color: '#00000059' } },
}

describe('buildElevationSchematicSpec', () => {
  it('builds the fixed elevation page from the shadow token set', () => {
    const spec = buildElevationSchematicSpec(variables)

    expect(spec.pageName).toBe('03 — Elevation')
    expect(spec.frameName).toBe('Elevation Schematic')
    expect(spec.rows).toHaveLength(3)
    expect(spec.rows[0]?.cards[0]).toMatchObject({
      token: 'elevation-0',
      label: 'None',
    })
    expect(spec.rows[2]?.cards[1]).toMatchObject({
      token: 'elevation-5',
      label: 'Extra high',
    })
  })
})
