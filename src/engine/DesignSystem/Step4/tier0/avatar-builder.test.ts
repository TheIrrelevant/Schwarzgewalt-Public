/**
 * @file Tests for the Avatar component-set script generator
 * @module engine/step4/tier0/avatar-builder.test
 * @category test
 * @last-model amelia(claude-family)
 */

import { describe, expect, it } from 'vitest'
import { generateAvatarScript } from './avatar-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Avatar',
  componentKey: 'avatar',
  componentId: 'tier0-avatar',
  tier: 'tier-0',
  variants: {
    shape: { default: 'circle', values: ['circle', 'square'] },
    size: { default: 'md', values: ['sm', 'md', 'lg'] },
    status: { default: 'online', values: ['online', 'busy', 'focused', 'offline'] },
  },
  slots: [],
} as LibraryComponentAnatomy

describe('generateAvatarScript', () => {
  it('generates a valid script string', () => {
    const script = generateAvatarScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(100)
  })

  it('includes correct variant name format with Shape, Size, and Status', () => {
    const script = generateAvatarScript(MOCK_ANATOMY)
    expect(script).toContain("Shape=' + shape + ', Size=' + size + ', Status=' + status")
  })

  it('calls combineVariants with component name Avatar', () => {
    const script = generateAvatarScript(MOCK_ANATOMY)
    expect(script).toContain("combineVariants(components, 'Avatar')")
  })

  it('returns componentSetId and createdNodes via json.safe', () => {
    const script = generateAvatarScript(MOCK_ANATOMY)
    expect(script).toContain('componentSetId')
    expect(script).toContain('createdNodes')
    expect(script).toContain('json.safe')
  })

  it('references avatar token aliases', () => {
    const script = generateAvatarScript(MOCK_ANATOMY)
    expect(script).toContain('avatar/')
    expect(script).toContain('resolveAlias')
  })

  it('includes shape and status variants', () => {
    const script = generateAvatarScript(MOCK_ANATOMY)
    expect(script).toContain("'circle'")
    expect(script).toContain("'square'")
    expect(script).toContain("'online'")
    expect(script).toContain("'offline'")
  })
})
