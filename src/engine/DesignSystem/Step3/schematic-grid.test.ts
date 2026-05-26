/**
 * @file Tests for the fixed-layout Step 3 grid schematic spec
 * @module engine/step3/schematic-grid.test
 * @category test
 * @last-updated 2026-03-07T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added grid schematic spec coverage
 */

import { describe, expect, it } from 'vitest'
import { buildGridSchematicSpec } from './schematic-grid'
import type { DesignVariableMap } from '../../../types/variables'

const variables: DesignVariableMap = {
  'grid-columns': { $type: 'number', $value: 12 },
  'grid-gutter': { $type: 'number', $value: 24 },
  'grid-margin': { $type: 'number', $value: 16 },
  'breakpoint-md': { $type: 'number', $value: 768 },
  'breakpoint-lg': { $type: 'number', $value: 1024 },
  'breakpoint-xl': { $type: 'number', $value: 1280 },
}

describe('buildGridSchematicSpec', () => {
  it('creates the fixed grid documentation page matching the live Figma board', () => {
    const spec = buildGridSchematicSpec(variables)

    expect(spec.pageName).toBe('05 — Grid System')
    expect(spec.frameName).toBe('Grid System Schematic')
    expect(spec.columnGrid.title).toBe('Layout System')
    expect(spec.columnGrid.desktop.frameWidth).toBe(1260)
    expect(spec.columnGrid.desktop.frameHeight).toBe(360)
    expect(spec.columnGrid.desktop.columns).toBe(12)
    expect(spec.columnGrid.desktop.columnWidth).toBe(64)
    expect(spec.columnGrid.desktop.gutter).toBe(24)
    expect(spec.columnGrid.tablet.frameWidth).toBe(664)
    expect(spec.columnGrid.tablet.columns).toBe(8)
    expect(spec.columnGrid.mobile.frameWidth).toBe(344)
    expect(spec.columnGrid.mobile.columns).toBe(4)
    expect(spec.breakpointTable.rows.map((row) => row.columnWidth)).toEqual(['64px', '48px', '32px'])
  })
})
