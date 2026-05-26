/**
 * @file Tests for the fixed-layout Step 3 iconography schematic spec
 * @module engine/step3/schematic-iconography.test
 * @category test
 * @last-updated 2026-03-07T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added iconography schematic spec coverage
 */

import { describe, expect, it } from 'vitest'
import { buildIconographySchematicSpec, countIconographyCategories, countIconographyIcons, flattenIconReferences } from './schematic-iconography'

describe('buildIconographySchematicSpec', () => {
  it('creates the fixed iconography documentation page for web and mobile essentials', () => {
    const spec = buildIconographySchematicSpec()

    expect(spec.pageName).toBe('04 — Iconography')
    expect(spec.frameName).toBe('Iconography Schematic')
    expect(spec.iconSizeToken).toBe('icon-lg')
    expect(spec.strokeToken).toBe('icon-stroke-bold')
    expect(spec.categories).toHaveLength(countIconographyCategories())
    expect(countIconographyIcons(spec.categories)).toBeGreaterThan(100)
    expect(flattenIconReferences(spec.categories).some((icon) => icon.name === 'smartphone')).toBe(true)
    expect(flattenIconReferences(spec.categories).some((icon) => icon.name === 'shopping-cart')).toBe(true)
    expect(spec.categories.every((category) => category.rows.length === 1)).toBe(true)
  })
})
