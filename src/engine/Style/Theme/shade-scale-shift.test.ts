/**
 * @file Unit tests for shade scale index shift generator
 * @module engine/Style/Theme/shade-scale-shift.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import { generateShadeScaleShifts } from './shade-scale-shift'
import type { ColorShadeScale } from '../../../types/system-tokens'

const MOCK_PRIMARY_SCALE: ColorShadeScale = {
  name: 'primary',
  base: '#6366F1',
  shades: {
    50: '#F5F5FE',
    100: '#E0E0FC',
    200: '#C2C3F9',
    300: '#A3A5F5',
    400: '#8385F3',
    500: '#6366F1',
    600: '#5254C5',
    700: '#404299',
    800: '#2E306E',
    900: '#1C1D43',
  },
}

const MOCK_ACCENT_SCALE: ColorShadeScale = {
  name: 'accent',
  base: '#F59E0B',
  shades: {
    50: '#FEF9EB',
    100: '#FDF0CC',
    200: '#FBE199',
    300: '#F9D266',
    400: '#F7C333',
    500: '#F59E0B',
    600: '#C98209',
    700: '#9C6507',
    800: '#704905',
    900: '#442C03',
  },
}

describe('generateShadeScaleShifts', () => {
  it('shifts light mode 2 steps up and dark mode 2 steps down', () => {
    const result = generateShadeScaleShifts([MOCK_PRIMARY_SCALE])

    // primary-500: light should get 300 value, dark should get 700 value
    const p500 = result.overrides.find((o) => o.tokenName === 'primary-500')
    expect(p500).toBeDefined()
    expect(p500!.standardHex).toBe('#6366F1')
    expect(p500!.lightHex).toBe('#A3A5F5')   // shade 300
    expect(p500!.darkHex).toBe('#404299')     // shade 700
  })

  it('clamps at top boundary (shade 50 stays at 50 for light)', () => {
    const result = generateShadeScaleShifts([MOCK_PRIMARY_SCALE])

    // primary-50: light can't go higher, clamp to 50
    const p50 = result.overrides.find((o) => o.tokenName === 'primary-50')
    expect(p50).toBeDefined()
    expect(p50!.lightHex).toBe('#F5F5FE') // stays at 50
    expect(p50!.darkHex).toBe('#C2C3F9')  // shade 200

    // primary-100: light shifts to 50 (only 1 step available)
    const p100 = result.overrides.find((o) => o.tokenName === 'primary-100')
    expect(p100).toBeDefined()
    expect(p100!.lightHex).toBe('#F5F5FE') // clamped to 50
  })

  it('clamps at bottom boundary (shade 900 stays at 900 for dark)', () => {
    const result = generateShadeScaleShifts([MOCK_PRIMARY_SCALE])

    // primary-900: dark can't go lower, clamp to 900
    const p900 = result.overrides.find((o) => o.tokenName === 'primary-900')
    expect(p900).toBeDefined()
    expect(p900!.darkHex).toBe('#1C1D43')  // stays at 900
    expect(p900!.lightHex).toBe('#404299')  // shade 700

    // primary-800: dark shifts to 900 (only 1 step available)
    const p800 = result.overrides.find((o) => o.tokenName === 'primary-800')
    expect(p800).toBeDefined()
    expect(p800!.darkHex).toBe('#1C1D43')  // clamped to 900
  })

  it('generates 10 overrides per scale', () => {
    const result = generateShadeScaleShifts([MOCK_PRIMARY_SCALE])
    expect(result.overrides).toHaveLength(10)
  })

  it('handles multiple scales', () => {
    const result = generateShadeScaleShifts([MOCK_PRIMARY_SCALE, MOCK_ACCENT_SCALE])
    expect(result.overrides).toHaveLength(20)

    const a500 = result.overrides.find((o) => o.tokenName === 'accent-500')
    expect(a500!.standardHex).toBe('#F59E0B')
    expect(a500!.lightHex).toBe('#F9D266')   // shade 300
    expect(a500!.darkHex).toBe('#9C6507')     // shade 700
  })

  it('skips utility constants (color-dark, color-light)', () => {
    const utilityConstants: Record<string, string> = {
      'color-dark': '#000000',
      'color-light': '#FFFFFF',
      'background': '#FFFFFF',
    }

    const result = generateShadeScaleShifts([MOCK_PRIMARY_SCALE], utilityConstants)
    expect(result.skippedConstants).toContain('color-dark')
    expect(result.skippedConstants).toContain('color-light')
    // background is not a constant, should not be in skipped
    expect(result.skippedConstants).not.toContain('background')
  })

  it('returns empty result for empty input', () => {
    const result = generateShadeScaleShifts([])
    expect(result.overrides).toHaveLength(0)
    expect(result.skippedConstants).toHaveLength(0)
  })
})
