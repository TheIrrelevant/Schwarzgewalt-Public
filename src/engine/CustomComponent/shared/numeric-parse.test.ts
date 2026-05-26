/**
 * @file Unit tests for numeric parsing — px/rem/em conversion + nearest match
 * @module engine/custom-component/numeric-parse.test
 * @category test
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — P3 covers parsing units, fallback null, nearest selection from a sorted list
 */

import { describe, it, expect } from 'vitest'
import { parseNumericToPx, findNearestNumeric } from './numeric-parse'

describe('parseNumericToPx', () => {
  it('parses bare numbers as px', () => {
    expect(parseNumericToPx('16')).toBe(16)
  })
  it('parses px values', () => {
    expect(parseNumericToPx('12px')).toBe(12)
  })
  it('converts rem to px (16 baseline)', () => {
    expect(parseNumericToPx('1rem')).toBe(16)
    expect(parseNumericToPx('0.5rem')).toBe(8)
  })
  it('converts em to px (16 baseline)', () => {
    expect(parseNumericToPx('2em')).toBe(32)
  })
  it('rejects unsupported units', () => {
    expect(parseNumericToPx('100%')).toBeNull()
    expect(parseNumericToPx('1vh')).toBeNull()
  })
  it('rejects non-numeric input', () => {
    expect(parseNumericToPx('auto')).toBeNull()
  })
})

describe('findNearestNumeric', () => {
  it('finds the exact match', () => {
    const result = findNearestNumeric(8, [4, 8, 12, 16])
    expect(result).toEqual({ index: 1, delta: 0 })
  })
  it('picks the closest when no exact match', () => {
    const result = findNearestNumeric(13, [4, 8, 12, 16])
    expect(result).not.toBeNull()
    if (result !== null) {
      expect(result.index).toBe(2)
      expect(result.delta).toBe(1)
    }
  })
  it('returns null for empty list', () => {
    expect(findNearestNumeric(8, [])).toBeNull()
  })
})
