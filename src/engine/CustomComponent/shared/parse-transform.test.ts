/**
 * @file Unit tests for transform parsing + rotation override
 * @module engine/custom-component/parse-transform.test
 * @category test
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — rotation extraction and transform rebuild round-trip
 */

import { describe, it, expect } from 'vitest'
import { parseTransform, getRotationDeg, rebuildTransform } from './parse-transform'

describe('parseTransform', () => {
  it('splits a single function', () => {
    expect(parseTransform('rotate(45deg)')).toEqual([{ fn: 'rotate', args: ['45deg'] }])
  })
  it('splits multiple functions', () => {
    const out = parseTransform('translateX(-50%) rotateZ(-45deg)')
    expect(out.length).toBe(2)
    expect(out[1].fn).toBe('rotateZ')
  })
})

describe('getRotationDeg', () => {
  it('returns deg from rotateZ', () => {
    expect(getRotationDeg('translateX(-50%) rotateZ(-60deg)')).toBe(-60)
  })
  it('returns deg from rotate', () => {
    expect(getRotationDeg('rotate(45deg)')).toBe(45)
  })
  it('returns null when no rotation present', () => {
    expect(getRotationDeg('translate(10px, 20px)')).toBeNull()
  })
})

describe('rebuildTransform', () => {
  it('preserves the chain when no override', () => {
    const fns = parseTransform('translateX(-50%) rotateZ(-45deg)')
    expect(rebuildTransform(fns, null)).toBe('translateX(-50%) rotateZ(-45deg)')
  })
  it('swaps rotation in place keeping other functions', () => {
    const fns = parseTransform('translateX(-50%) rotateZ(-45deg)')
    expect(rebuildTransform(fns, 30)).toBe('translateX(-50%) rotateZ(30deg)')
  })
  it('appends rotate when override given on a chain without rotation', () => {
    const fns = parseTransform('translateX(-50%)')
    expect(rebuildTransform(fns, 30)).toBe('translateX(-50%) rotate(30deg)')
  })
})
