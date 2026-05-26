/**
 * @file Tests for dark theme color generation
 * @module core/theming/dark-theme-generator.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import { generateDarkColors } from './dark-theme-generator'
import { hexToHsl } from './color-utils'
import type { ColorSelection } from '../../types/wizard'

const LIGHT: ColorSelection = {
  primary: '#3B82F6',
  secondary: '#8B5CF6',
  accent: '#F59E0B',
  background: '#FFFFFF',
  foreground: '#0A0A0A',
  border: '#E5E5E5',
  error: '#EF4444',
  warning: '#F59E0B',
  success: '#22C55E',
  info: '#3B82F6',
}

describe('generateDarkColors', () => {
  const dark = generateDarkColors(LIGHT)

  it('preserves core colors unchanged', () => {
    expect(dark.primary).toBe(LIGHT.primary)
    expect(dark.secondary).toBe(LIGHT.secondary)
    expect(dark.accent).toBe(LIGHT.accent)
  })

  it('generates dark background with low lightness', () => {
    const { l } = hexToHsl(dark.background)
    expect(l).toBeLessThanOrEqual(12)
    expect(l).toBeGreaterThanOrEqual(8)
  })

  it('generates light foreground with high lightness', () => {
    const { l } = hexToHsl(dark.foreground)
    expect(l).toBeGreaterThanOrEqual(90)
  })

  it('border is clearly visible against background', () => {
    const bgL = hexToHsl(dark.background).l
    const borderL = hexToHsl(dark.border).l
    expect(borderL - bgL).toBeGreaterThanOrEqual(10)
  })

  it('semantic colors have raised lightness for readability', () => {
    for (const key of ['error', 'warning', 'success', 'info'] as const) {
      const { l } = hexToHsl(dark[key])
      expect(l).toBeGreaterThanOrEqual(55)
      expect(l).toBeLessThanOrEqual(70)
    }
  })

  it('preserves hue of semantic colors', () => {
    for (const key of ['error', 'warning', 'success', 'info'] as const) {
      const lightH = hexToHsl(LIGHT[key]).h
      const darkH = hexToHsl(dark[key]).h
      expect(Math.abs(lightH - darkH)).toBeLessThanOrEqual(2)
    }
  })

  it('returns a complete ColorSelection', () => {
    const keys: (keyof ColorSelection)[] = [
      'primary', 'secondary', 'accent',
      'background', 'foreground', 'border',
      'error', 'warning', 'success', 'info',
    ]
    for (const key of keys) {
      expect(dark[key]).toBeDefined()
      expect(dark[key]).toMatch(/^#[0-9A-Fa-f]{6}$/)
    }
  })
})
