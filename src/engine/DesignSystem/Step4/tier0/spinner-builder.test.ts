/**
 * @file Tests for the Spinner component-set script generator
 * @module engine/step4/tier0/spinner-builder.test
 * @category test
 * @last-model amelia(claude-family)
 */

import { describe, expect, it } from 'vitest'
import { generateSpinnerScript } from './spinner-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Spinner',
  componentKey: 'spinner',
  componentId: 'tier0-spinner',
  tier: 'tier-0',
  variants: {
    size: { default: 'md', values: ['sm', 'md', 'lg'] },
    appearance: { default: 'default', values: ['default', 'success', 'error'] },
  },
  slots: [],
} as LibraryComponentAnatomy

describe('generateSpinnerScript', () => {
  it('generates a valid script string', () => {
    const script = generateSpinnerScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(100)
  })

  it('includes correct variant name format', () => {
    const script = generateSpinnerScript(MOCK_ANATOMY)
    expect(script).toContain("Size=' + size + ', Appearance=' + appearance")
  })

  it('calls combineVariants with component name Spinner', () => {
    const script = generateSpinnerScript(MOCK_ANATOMY)
    expect(script).toContain("combineVariants(components, 'Spinner')")
  })

  it('returns componentSetId and createdNodes via json.safe', () => {
    const script = generateSpinnerScript(MOCK_ANATOMY)
    expect(script).toContain('componentSetId')
    expect(script).toContain('createdNodes')
    expect(script).toContain('json.safe')
  })

  it('references spinner token aliases', () => {
    const script = generateSpinnerScript(MOCK_ANATOMY)
    expect(script).toContain('spinner/')
    expect(script).toContain('/stroke')
  })

  it('resolves loader-circle icon from local components', () => {
    const script = generateSpinnerScript(MOCK_ANATOMY)
    expect(script).toContain('loader-circle')
    expect(script).toContain('findComponent')
  })
})
