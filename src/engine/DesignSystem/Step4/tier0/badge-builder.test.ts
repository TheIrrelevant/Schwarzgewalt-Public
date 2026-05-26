/**
 * @file Tests for the Badge component-set script generator
 * @module engine/step4/tier0/badge-builder.test
 * @category test
 * @last-model amelia(claude-family)
 */

import { describe, expect, it } from 'vitest'
import { generateBadgeScript } from './badge-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Badge',
  componentKey: 'badge',
  componentId: 'tier0-badge',
  tier: 'tier-0',
  variants: {
    type: { default: 'lozenge', values: ['lozenge', 'badge'] },
    tone: { default: 'neutral', values: ['unlimited', 'max-value', 'discovery', 'warning', 'danger', 'success', 'inverse', 'info', 'neutral'] },
    size: { default: 'md', values: ['sm', 'md', 'lg'] },
  },
  slots: [],
} as LibraryComponentAnatomy

describe('generateBadgeScript', () => {
  it('generates a valid script string', () => {
    const script = generateBadgeScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(100)
  })

  it('includes correct variant name format with Type, Tone, and Size', () => {
    const script = generateBadgeScript(MOCK_ANATOMY)
    expect(script).toContain("Type=' + badgeType + ', Tone=' + tone + ', Size=' + size")
  })

  it('calls combineVariants with component name Badge', () => {
    const script = generateBadgeScript(MOCK_ANATOMY)
    expect(script).toContain("combineVariants(components, 'Badge')")
  })

  it('returns componentSetId and createdNodes via json.safe', () => {
    const script = generateBadgeScript(MOCK_ANATOMY)
    expect(script).toContain('componentSetId')
    expect(script).toContain('createdNodes')
    expect(script).toContain('json.safe')
  })

  it('references badge token aliases', () => {
    const script = generateBadgeScript(MOCK_ANATOMY)
    expect(script).toContain('badge/')
    expect(script).toContain('/subtle/')
  })

  it('includes both lozenge and badge types', () => {
    const script = generateBadgeScript(MOCK_ANATOMY)
    expect(script).toContain("'lozenge'")
    expect(script).toContain("'badge'")
  })
})
