/**
 * @file Tests for the Skeleton component-set script generator
 * @module engine/step4/tier0/skeleton-builder.test
 * @category test
 * @last-model amelia(claude-family)
 */

import { describe, expect, it } from 'vitest'
import { generateSkeletonScript } from './skeleton-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Skeleton',
  componentKey: 'skeleton',
  componentId: 'tier0-skeleton',
  tier: 'tier-0',
  variants: {
    shape: { default: 'line', values: ['line', 'circle', 'rectangle'] },
    size: { default: 'md', values: ['sm', 'md', 'lg'] },
  },
  slots: [],
} as LibraryComponentAnatomy

describe('generateSkeletonScript', () => {
  it('generates a valid script string', () => {
    const script = generateSkeletonScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(100)
  })

  it('includes correct variant name format with Shape and Size', () => {
    const script = generateSkeletonScript(MOCK_ANATOMY)
    expect(script).toContain("Shape=' + shape + ', Size=' + size")
  })

  it('calls combineVariants with component name Skeleton', () => {
    const script = generateSkeletonScript(MOCK_ANATOMY)
    expect(script).toContain("combineVariants(components, 'Skeleton')")
  })

  it('returns componentSetId and createdNodes via json.safe', () => {
    const script = generateSkeletonScript(MOCK_ANATOMY)
    expect(script).toContain('componentSetId')
    expect(script).toContain('createdNodes')
    expect(script).toContain('json.safe')
  })

  it('references skeleton token aliases', () => {
    const script = generateSkeletonScript(MOCK_ANATOMY)
    expect(script).toContain('skeleton/')
    expect(script).toContain('resolveAlias')
  })

  it('includes all three shape types', () => {
    const script = generateSkeletonScript(MOCK_ANATOMY)
    expect(script).toContain("'line'")
    expect(script).toContain("'circle'")
    expect(script).toContain("'rectangle'")
  })
})
