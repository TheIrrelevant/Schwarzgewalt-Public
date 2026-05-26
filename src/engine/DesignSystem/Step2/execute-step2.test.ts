/**
 * @file Tests for Step 2 font style candidate resolution against live Figma registry data
 * @module engine/step2/execute-step2.test
 * @category test
 */

import { describe, expect, it } from 'vitest'
import { getFontStyleCandidates } from './execute-step2'

describe('getFontStyleCandidates', () => {
  it('prefers the exact live Figma style name over heuristic formatting', () => {
    const registry = new Map([
      ['Inter', ['Regular', 'Medium', 'Semi Bold', 'Bold']],
    ])

    const candidates = getFontStyleCandidates('Inter', 600, 'SemiBold', registry)

    expect(candidates[0]).toBe('Semi Bold')
    expect(candidates).not.toContain('SemiBold')
  })

  it('falls back to the closest live style by weight when the requested style is missing', () => {
    const registry = new Map([
      ['Avenir', ['Book', 'Medium', 'Heavy']],
    ])

    const candidates = getFontStyleCandidates('Avenir', 700, 'Bold', registry)

    expect(candidates[0]).toBe('Heavy')
    expect(candidates[1]).toBe('Medium')
  })

  it('keeps heuristic candidates when no live registry entry exists', () => {
    const candidates = getFontStyleCandidates('Unknown Family', 600, 'Semi Bold', new Map())

    expect(candidates[0]).toBe('Semi Bold')
    expect(candidates).toContain('Medium')
  })
})
