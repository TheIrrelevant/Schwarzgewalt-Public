/**
 * @file Unit tests for the box-shadow parser
 * @module engine/custom-component/parse-box-shadow.test
 * @category test
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — drop/inset/rgba/multi-shadow comma split, rebuild fidelity
 */

import { describe, it, expect } from 'vitest'
import { parseBoxShadow, rebuildBoxShadow } from './parse-box-shadow'

describe('parseBoxShadow', () => {
  it('parses a single drop shadow with hex color', () => {
    const s = parseBoxShadow('2px 4px 8px #000')
    expect(s.length).toBe(1)
    expect(s[0].type).toBe('drop')
    expect(s[0].offsetX).toBe(2)
    expect(s[0].offsetY).toBe(4)
    expect(s[0].blur).toBe(8)
    expect(s[0].colorHex).toBe('#000000')
  })

  it('parses inset shadow', () => {
    const s = parseBoxShadow('inset 0px 0px 4px rgba(255,255,255,0.5)')
    expect(s.length).toBe(1)
    expect(s[0].type).toBe('inset')
    expect(s[0].rawColor).toBe('rgba(255,255,255,0.5)')
    expect(s[0].colorHex).toBe('#ffffff')
  })

  it('parses spread when 4 numerics present', () => {
    const s = parseBoxShadow('1px 2px 3px 4px black')
    expect(s[0].spread).toBe(4)
  })

  it('splits multiple comma-separated shadows without breaking on rgba commas', () => {
    const s = parseBoxShadow(`
      15px 0px 35px rgba(255, 255, 255, 0.474),
      -15px 0px 40px 5px rgba(128, 128, 128, 0.563),
      inset 0px 0px 4px 0px rgba(255, 255, 255, 0.226)
    `)
    expect(s.length).toBe(3)
    expect(s[0].type).toBe('drop')
    expect(s[1].spread).toBe(5)
    expect(s[2].type).toBe('inset')
  })

  it('returns empty for "none"', () => {
    expect(parseBoxShadow('none')).toEqual([])
  })

  it('returns empty for malformed input', () => {
    expect(parseBoxShadow('abc')).toEqual([])
  })
})

describe('rebuildBoxShadow', () => {
  it('round-trips parsed shadows back to a valid string', () => {
    const s = parseBoxShadow('2px 4px 8px 0px #000000')
    expect(rebuildBoxShadow(s, {})).toBe('2px 4px 8px 0px #000000')
  })

  it('preserves inset keyword', () => {
    const s = parseBoxShadow('inset 1px 2px 3px 0px #ff0000')
    expect(rebuildBoxShadow(s, {})).toBe('inset 1px 2px 3px 0px #ff0000')
  })

  it('overrides specific shadow colors by index', () => {
    const s = parseBoxShadow('1px 0px 0px 0px #000, 2px 0px 0px 0px #fff')
    const out = rebuildBoxShadow(s, { 1: '#abc' })
    expect(out).toContain('1px 0px 0px 0px #000')
    expect(out).toContain('2px 0px 0px 0px #abc')
  })
})
