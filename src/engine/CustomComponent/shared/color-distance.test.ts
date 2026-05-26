/**
 * @file Unit tests for color distance — hex parsing, Lab conversion, nearest match
 * @module engine/custom-component/color-distance.test
 * @category test
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — P3 covers hex/3, hex/6, identical-color delta=0, nearest from a palette
 */

import { describe, it, expect } from 'vitest'
import { parseHexToRgb, parseColorToRgb, normalizeColor, hexToLab, deltaE, findNearestColor } from './color-distance'

describe('parseHexToRgb', () => {
  it('parses 6-char hex', () => {
    expect(parseHexToRgb('#FF8800')).toEqual({ r: 255, g: 136, b: 0 })
  })
  it('parses 3-char hex shorthand', () => {
    expect(parseHexToRgb('#F80')).toEqual({ r: 255, g: 136, b: 0 })
  })
  it('rejects non-hex strings', () => {
    expect(parseHexToRgb('rgb(255,0,0)')).toBeNull()
    expect(parseHexToRgb('#GGGGGG')).toBeNull()
  })
})

describe('hexToLab + deltaE', () => {
  it('identical hex has delta 0', () => {
    const a = hexToLab('#3B82F6')!
    const b = hexToLab('#3B82F6')!
    expect(deltaE(a, b)).toBeCloseTo(0, 5)
  })
  it('very close hex has small delta', () => {
    const a = hexToLab('#3B82F6')!
    const b = hexToLab('#3C82F6')!
    expect(deltaE(a, b)).toBeLessThan(2)
  })
  it('contrasting colors have large delta', () => {
    const a = hexToLab('#000000')!
    const b = hexToLab('#FFFFFF')!
    expect(deltaE(a, b)).toBeGreaterThan(80)
  })
})

describe('parseColorToRgb', () => {
  it('parses rgb() values', () => {
    expect(parseColorToRgb('rgb(128, 64, 32)')).toEqual({ r: 128, g: 64, b: 32 })
  })
  it('parses rgba() and drops the alpha', () => {
    expect(parseColorToRgb('rgba(255, 0, 0, 0.5)')).toEqual({ r: 255, g: 0, b: 0 })
  })
  it('parses named colors (black, white, gray)', () => {
    expect(parseColorToRgb('black')).toEqual({ r: 0, g: 0, b: 0 })
    expect(parseColorToRgb('white')).toEqual({ r: 255, g: 255, b: 255 })
    expect(parseColorToRgb('gray')).toEqual({ r: 128, g: 128, b: 128 })
  })
  it('still parses hex through parseColorToRgb', () => {
    expect(parseColorToRgb('#3B82F6')).toEqual({ r: 59, g: 130, b: 246 })
  })
  it('rejects unknown identifiers', () => {
    expect(parseColorToRgb('not-a-color-name')).toBeNull()
  })
})

describe('normalizeColor', () => {
  it('normalizes rgb to canonical hex', () => {
    expect(normalizeColor('rgb(59, 130, 246)')).toBe('#3b82f6')
  })
  it('normalizes named color to hex', () => {
    expect(normalizeColor('black')).toBe('#000000')
    expect(normalizeColor('gray')).toBe('#808080')
  })
  it('passes hex through unchanged (lowercased)', () => {
    expect(normalizeColor('#FFAABB')).toBe('#ffaabb')
  })
  it('returns null for unparseable input', () => {
    expect(normalizeColor('linear-gradient(...)')).toBeNull()
  })
})

describe('findNearestColor', () => {
  it('picks the closest hex from a palette', () => {
    const palette = ['#000000', '#FFFFFF', '#3B82F6', '#22C55E']
    const result = findNearestColor('#3C82F7', palette)
    expect(result).not.toBeNull()
    if (result !== null) {
      expect(result.index).toBe(2)
      expect(result.distance).toBeLessThan(2)
    }
  })
  it('returns null for invalid target', () => {
    expect(findNearestColor('not-a-color', ['#000', '#FFF'])).toBeNull()
  })
  it('returns null for empty palette', () => {
    expect(findNearestColor('#abc', [])).toBeNull()
  })
})
