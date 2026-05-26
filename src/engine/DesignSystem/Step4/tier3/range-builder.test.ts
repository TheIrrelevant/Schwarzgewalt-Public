/**
 * @file Range builder unit tests — token map, anatomy, variant matrix, script generator
 * @module engine/step4/tier3/range-builder.test
 * @category test
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Rewritten for use_figma script generator pattern (Phase 3 migration)
 */

import { describe, it, expect } from 'vitest'
import rangeTokensJson from '../../../../../Library/Component Tokens/Tier-3/range-tokens.json'
import rangeAnatomyJson from '../../../../../Library/Component Anatomy/Tier-3/range-anatomy.json'
import { generateRangeScript } from './range-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Range',
  componentKey: 'range',
  componentId: 'tier3-range',
  states: ['default', 'hover', 'active', 'focused', 'disabled'],
  variants: {},
  slots: [],
  anatomy: { root: { element: 'input', role: 'slider' } },
}

describe('Range Token Map', () => {
  it('has correct componentKey', () => {
    expect(rangeTokensJson.componentKey).toBe('range')
  })

  it('has _metadata with tier-3', () => {
    expect(rangeTokensJson._metadata.tier).toBe('tier-3')
  })

  it('has track fill aliases for default, hover, disabled', () => {
    const aliases = rangeTokensJson.aliases as Record<string, string>
    expect(aliases['range/track/fill']).toBe('neutral-200')
    expect(aliases['range/track/hover/fill']).toBe('neutral-300')
    expect(aliases['range/track/disabled/fill']).toBe('neutral-100')
  })

  it('has fill color aliases for default, hover, active, disabled', () => {
    const aliases = rangeTokensJson.aliases as Record<string, string>
    expect(aliases['range/fill/default']).toBe('primary-500')
    expect(aliases['range/fill/hover']).toBe('primary-600')
    expect(aliases['range/fill/active']).toBe('primary-700')
    expect(aliases['range/fill/disabled']).toBe('neutral-300')
  })

  it('has thumb fill aliases for all 5 states', () => {
    const aliases = rangeTokensJson.aliases as Record<string, string>
    expect(aliases['range/thumb/fill']).toBeDefined()
    expect(aliases['range/thumb/hover/fill']).toBeDefined()
    expect(aliases['range/thumb/active/fill']).toBeDefined()
    expect(aliases['range/thumb/focused/fill']).toBeDefined()
    expect(aliases['range/thumb/disabled/fill']).toBeDefined()
  })

  it('has thumb border aliases for all 5 states', () => {
    const aliases = rangeTokensJson.aliases as Record<string, string>
    expect(aliases['range/thumb/border']).toBeDefined()
    expect(aliases['range/thumb/hover/border']).toBeDefined()
    expect(aliases['range/thumb/active/border']).toBeDefined()
    expect(aliases['range/thumb/focused/border']).toBeDefined()
    expect(aliases['range/thumb/disabled/border']).toBeDefined()
  })

  it('has focus-ring alias for focused thumb', () => {
    const aliases = rangeTokensJson.aliases as Record<string, string>
    expect(aliases['range/thumb/focused/focus-ring']).toBe('focus-ring-color')
  })

  it('has exactly 18 aliases', () => {
    const aliasCount = Object.keys(rangeTokensJson.aliases).length
    expect(aliasCount).toBe(18)
  })
})

describe('Range Anatomy', () => {
  it('has correct componentKey', () => {
    expect(rangeAnatomyJson.componentKey).toBe('range')
  })

  it('has correct componentName', () => {
    expect(rangeAnatomyJson.componentName).toBe('Range')
  })

  it('defines 5 states', () => {
    expect(rangeAnatomyJson.states).toHaveLength(5)
    expect(rangeAnatomyJson.states).toContain('default')
    expect(rangeAnatomyJson.states).toContain('hover')
    expect(rangeAnatomyJson.states).toContain('active')
    expect(rangeAnatomyJson.states).toContain('focused')
    expect(rangeAnatomyJson.states).toContain('disabled')
  })

  it('has track slot as required', () => {
    const trackSlot = rangeAnatomyJson.slots.find((s: { name: string }) => s.name === 'track')
    expect(trackSlot).toBeDefined()
    expect(trackSlot?.required).toBe(true)
  })

  it('has thumb slot as required', () => {
    const thumbSlot = rangeAnatomyJson.slots.find((s: { name: string }) => s.name === 'thumb')
    expect(thumbSlot).toBeDefined()
    expect(thumbSlot?.required).toBe(true)
  })

  it('has value-indicator slot as optional', () => {
    const viSlot = rangeAnatomyJson.slots.find((s: { name: string }) => s.name === 'value-indicator')
    expect(viSlot).toBeDefined()
    expect(viSlot?.required).toBe(false)
  })

  it('has anatomy root with slider role', () => {
    expect(rangeAnatomyJson.anatomy.root.role).toBe('slider')
  })
})

describe('Range Size Spec', () => {
  const sizes = rangeTokensJson.sizes as Record<string, Record<string, unknown>>

  it('has sm/md/lg sizes', () => {
    expect(Object.keys(sizes)).toEqual(['sm', 'md', 'lg'])
  })

  it('sm has correct dimensions', () => {
    expect(sizes.sm.trackHeight).toBe(4)
    expect(sizes.sm.trackWidth).toBe(160)
    expect(sizes.sm.thumbSize).toBe(12)
    expect(sizes.sm.fillWidthPercent).toBe(40)
  })

  it('md has correct dimensions', () => {
    expect(sizes.md.trackHeight).toBe(6)
    expect(sizes.md.trackWidth).toBe(200)
    expect(sizes.md.thumbSize).toBe(16)
    expect(sizes.md.fillWidthPercent).toBe(40)
  })

  it('lg has correct dimensions', () => {
    expect(sizes.lg.trackHeight).toBe(8)
    expect(sizes.lg.trackWidth).toBe(280)
    expect(sizes.lg.thumbSize).toBe(20)
    expect(sizes.lg.fillWidthPercent).toBe(40)
  })

  it('thumb is always larger than track for visual prominence', () => {
    for (const size of Object.values(sizes)) {
      expect(size.thumbSize).toBeGreaterThan(size.trackHeight as number)
    }
  })
})

describe('Range Variant Matrix', () => {
  const SIZES = ['sm', 'md', 'lg'] as const
  const STATES = ['default', 'hover', 'active', 'focused', 'disabled'] as const

  it('produces 15 variants (3 sizes x 5 states)', () => {
    const variants = SIZES.flatMap((size) =>
      STATES.map((state) => ({ size, state })),
    )
    expect(variants).toHaveLength(15)
  })

  it('all track fill aliases referenced by builder exist in token map', () => {
    const aliases = rangeTokensJson.aliases as Record<string, string>
    expect(aliases['range/track/fill']).toBeDefined()
    expect(aliases['range/track/hover/fill']).toBeDefined()
    expect(aliases['range/track/disabled/fill']).toBeDefined()
  })

  it('all fill color aliases exist in token map', () => {
    const aliases = rangeTokensJson.aliases as Record<string, string>
    expect(aliases['range/fill/default']).toBeDefined()
    expect(aliases['range/fill/hover']).toBeDefined()
    expect(aliases['range/fill/active']).toBeDefined()
    expect(aliases['range/fill/disabled']).toBeDefined()
  })

  it('all thumb fill aliases exist in token map', () => {
    const aliases = rangeTokensJson.aliases as Record<string, string>
    for (const state of STATES) {
      const key = state === 'default'
        ? 'range/thumb/fill'
        : `range/thumb/${state}/fill`
      expect(aliases[key]).toBeDefined()
    }
  })
})

describe('generateRangeScript', () => {
  it('returns a non-empty string', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(0)
  })

  it('embeds all 3 sizes from token data', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(script).toContain('"sm"')
    expect(script).toContain('"md"')
    expect(script).toContain('"lg"')
  })

  it('embeds all 5 states', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    for (const state of ['default', 'hover', 'active', 'focused', 'disabled']) {
      expect(script).toContain(`'${state}'`)
    }
  })

  it('calls combineVariants to create component set', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(script).toContain('combineVariants')
    expect(script).toContain("'Range'")
  })

  it('adds Show Fill boolean component property', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(script).toContain("'Show Fill'")
    expect(script).toContain("'BOOLEAN'")
  })

  it('binds fill tokens for track, fill segment, and thumb', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(script).toContain('bindFill')
    expect(script).toContain('resolveTrackFill')
    expect(script).toContain('resolveFillColor')
    expect(script).toContain('resolveThumbFill')
  })

  it('applies focus ring only on focused state', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(script).toContain("state === 'focused'")
    expect(script).toContain('setStroke')
    expect(script).toContain('strokeAlign')
    expect(script).toContain("'OUTSIDE'")
  })

  it('uses FULL_RADIUS for rounded track and thumb', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(script).toContain('cornerRadius')
    expect(script).toContain('FULL_RADIUS')
  })

  it('returns json.safe result with componentSetId', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(script).toContain('json.safe')
    expect(script).toContain('componentSetId')
  })

  it('disables clipsContent on root components', () => {
    const script = generateRangeScript(MOCK_ANATOMY)
    expect(script).toContain('clipsContent = false')
  })
})
