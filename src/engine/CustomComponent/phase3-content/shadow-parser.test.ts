/**
 * @file Tests for shadow-parser.ts -- box-shadow tokeniser + layer extraction
 * @module engine/custom-component/phase3-content/shadow-parser.test
 * @category test
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial
 */

import { describe, it, expect } from 'vitest'
import {
  splitTopLevelCommas,
  parseShadowSegment,
  parseBoxShadow,
  extractBoxShadows,
} from './shadow-parser'

describe('splitTopLevelCommas', () => {
  it('splits on top-level commas only', () => {
    expect(splitTopLevelCommas('a, b, c')).toEqual(['a', 'b', 'c'])
  })

  it('keeps rgba() commas intact', () => {
    expect(splitTopLevelCommas('0 1px 0 rgba(0,0,0,0.5), 2px 2px 4px #fff')).toEqual([
      '0 1px 0 rgba(0,0,0,0.5)',
      '2px 2px 4px #fff',
    ])
  })

  it('returns single item for a single shadow', () => {
    expect(splitTopLevelCommas('0 0 4px #fff')).toEqual(['0 0 4px #fff'])
  })

  it('handles nested hsl() with multiple args', () => {
    expect(splitTopLevelCommas('hsl(0, 0%, 100%) 1px 1px, hsl(0, 0%, 0%) 2px 2px')).toEqual([
      'hsl(0, 0%, 100%) 1px 1px',
      'hsl(0, 0%, 0%) 2px 2px',
    ])
  })
})

describe('parseShadowSegment', () => {
  it('parses a basic offset-x offset-y color shadow', () => {
    const l = parseShadowSegment('2px 3px #fff')!
    expect(l).toBeDefined()
    expect(l.offsetX).toBe(2)
    expect(l.offsetY).toBe(3)
    expect(l.blur).toBe(0)
    expect(l.spread).toBe(0)
    expect(l.color).toBe('#ffffff')
    expect(l.inset).toBe(false)
  })

  it('parses inset shadows with blur and spread', () => {
    const l = parseShadowSegment('inset 0 0 4px 2px rgba(0,0,0,0.5)')!
    expect(l.inset).toBe(true)
    expect(l.offsetX).toBe(0)
    expect(l.offsetY).toBe(0)
    expect(l.blur).toBe(4)
    expect(l.spread).toBe(2)
    expect(l.color).toBe('#000000')
  })

  it('parses negative offsets', () => {
    const l = parseShadowSegment('-6px -6px 12px #fff')!
    expect(l.offsetX).toBe(-6)
    expect(l.offsetY).toBe(-6)
  })

  it('converts rem to px', () => {
    const l = parseShadowSegment('1rem 0.5rem 0 #ccc')!
    expect(l.offsetX).toBe(16)
    expect(l.offsetY).toBe(8)
  })

  it('returns null when not enough lengths', () => {
    expect(parseShadowSegment('#fff')).toBeNull()
    expect(parseShadowSegment('inset')).toBeNull()
  })

  it('handles inset placed after lengths', () => {
    const l = parseShadowSegment('0 1px 2px #fff inset')!
    expect(l.inset).toBe(true)
    expect(l.color).toBe('#ffffff')
  })

  it('parses hsl colour', () => {
    const l = parseShadowSegment('0 0 4px hsl(0, 0%, 100%)')!
    expect(l.color).toBe('#ffffff')
  })
})

describe('parseBoxShadow', () => {
  it('parses a multi-layer neumorphic shadow', () => {
    const value = '-6px -6px 12px #fff, 6px 6px 12px #d1d9e6, inset 1px 1px 2px rgba(255,255,255,0.5)'
    const layers = parseBoxShadow(value)
    expect(layers).toHaveLength(3)
    expect(layers[0].inset).toBe(false)
    expect(layers[0].offsetX).toBe(-6)
    expect(layers[0].color).toBe('#ffffff')
    expect(layers[1].color).toBe('#d1d9e6')
    expect(layers[2].inset).toBe(true)
    expect(layers[2].color).toBe('#ffffff')
  })

  it('returns empty list for an unparseable value', () => {
    expect(parseBoxShadow('none')).toEqual([])
    expect(parseBoxShadow('')).toEqual([])
  })

  it('drops layers that cannot be parsed but keeps the valid ones', () => {
    const layers = parseBoxShadow('garbage, 0 1px 2px #fff')
    expect(layers).toHaveLength(1)
    expect(layers[0].color).toBe('#ffffff')
  })
})

describe('extractBoxShadows', () => {
  it('returns one declaration per rule with a box-shadow', () => {
    const css = `
      .a { box-shadow: 0 1px 2px #fff; color: red; }
      .b { background: red; }
      .c { box-shadow: 0 0 4px #ccc, 0 0 8px #333; }
    `
    const out = extractBoxShadows(css)
    expect(out).toHaveLength(2)
    expect(out[0].selector).toBe('.a')
    expect(out[0].layers).toHaveLength(1)
    expect(out[1].selector).toBe('.c')
    expect(out[1].layers).toHaveLength(2)
  })

  it('handles empty / invalid CSS without throwing', () => {
    expect(extractBoxShadows('')).toEqual([])
  })

  it('ignores text-shadow and filter', () => {
    const css = '.a { text-shadow: 0 1px 2px #fff; filter: drop-shadow(0 0 4px #fff); }'
    expect(extractBoxShadows(css)).toEqual([])
  })
})
