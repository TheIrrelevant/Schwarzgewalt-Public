/**
 * @file Tests for live Figma font registry overrides in font lookup
 * @module core/tokens/font-lookup.test
 * @category test
 */

import { describe, expect, it } from 'vitest'
import { getAvailableWeights, hasItalic, isFontAvailable } from './font-lookup'
import type { AvailableFigmaFont } from '../../types/figma-fonts'

const liveFonts: AvailableFigmaFont[] = [
  {
    family: 'Inter',
    styles: ['Regular', 'Medium', 'Semi Bold', 'Bold'],
    weights: [400, 500, 600, 700],
    italic: false,
  },
  {
    family: 'IBM Plex Mono',
    styles: ['Text', 'Text Italic'],
    weights: [400],
    italic: true,
  },
]

describe('font-lookup live registry support', () => {
  it('prefers live Figma weights over the local fallback catalog when available', () => {
    expect(getAvailableWeights('Inter', liveFonts)).toEqual([400, 500, 600, 700])
  })

  it('derives italic availability from the live Figma registry', () => {
    expect(hasItalic('IBM Plex Mono', liveFonts)).toBe(true)
  })

  it('checks whether a family exists in the live Figma registry', () => {
    expect(isFontAvailable('Inter', liveFonts)).toBe(true)
    expect(isFontAvailable('Avenir', liveFonts)).toBe(false)
  })
})
