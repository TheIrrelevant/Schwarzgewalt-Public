/**
 * @file Tests for the fixed-layout Step 3 typography schematic spec
 * @module engine/step3/schematic-typography.test
 * @category test
 * @last-updated 2026-03-07T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added typography schematic spec coverage
 */

import { describe, expect, it } from 'vitest'
import { buildTypographySchematicSpec } from './schematic-typography'
import { INITIAL_WIZARD_STATE } from '../../../types/wizard'

describe('buildTypographySchematicSpec', () => {
  it('builds the fixed typography page from the Step 2 text-style system', () => {
    const spec = buildTypographySchematicSpec(INITIAL_WIZARD_STATE)

    expect(spec.pageName).toBe('02 — Typography')
    expect(spec.frameName).toBe('Typography Schematic')
    expect(spec.scaleSection.rows.length).toBeGreaterThan(10)
    expect(spec.scaleSection.rows[0]).toMatchObject({
      label: 'H1 Headline',
      styleName: 'H1 Headline',
    })
    expect(spec.scaleSection.rows.some((row) => row.styleName === 'Button Medium')).toBe(true)
    expect(spec.scaleSection.rows.some((row) => row.styleName === 'Code Regular')).toBe(true)
    expect(spec.examplesSection.examples).toHaveLength(4)
    expect(spec.examplesSection.examples.at(-1)).toMatchObject({
      label: 'Button',
      styleName: 'Button Medium',
    })
  })
})
