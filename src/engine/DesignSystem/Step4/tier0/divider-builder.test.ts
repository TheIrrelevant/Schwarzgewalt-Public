/**
 * @file Tests for the Divider component-set script generator
 * @module engine/step4/tier0/divider-builder.test
 * @category test
 * @last-model amelia(claude-family)
 */

import { describe, expect, it } from 'vitest'
import { generateDividerScript } from './divider-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Divider',
  componentKey: 'divider',
  componentId: 'tier0-divider',
  tier: 'tier-0',
  variants: {
    orientation: { default: 'horizontal', values: ['horizontal', 'vertical'] },
    emphasis: { default: 'subtle', values: ['subtle', 'strong'] },
  },
  slots: [],
} as LibraryComponentAnatomy

describe('generateDividerScript', () => {
  it('generates a valid script string', () => {
    const script = generateDividerScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(100)
  })

  it('includes correct variant name format with Orientation and Appearance', () => {
    const script = generateDividerScript(MOCK_ANATOMY)
    expect(script).toContain("Orientation=' + orientation + ', Appearance=' + appearance")
  })

  it('calls combineVariants with component name Divider', () => {
    const script = generateDividerScript(MOCK_ANATOMY)
    expect(script).toContain("combineVariants(components, 'Divider')")
  })

  it('returns componentSetId and createdNodes via json.safe', () => {
    const script = generateDividerScript(MOCK_ANATOMY)
    expect(script).toContain('componentSetId')
    expect(script).toContain('createdNodes')
    expect(script).toContain('json.safe')
  })

  it('references divider token aliases', () => {
    const script = generateDividerScript(MOCK_ANATOMY)
    expect(script).toContain('divider/')
    expect(script).toContain('/stroke')
  })

  it('includes stroke weight definitions for subtle and strong', () => {
    const script = generateDividerScript(MOCK_ANATOMY)
    expect(script).toContain('subtle')
    expect(script).toContain('strong')
    expect(script).toContain('border-width-thin')
    expect(script).toContain('border-width-medium')
  })
})
