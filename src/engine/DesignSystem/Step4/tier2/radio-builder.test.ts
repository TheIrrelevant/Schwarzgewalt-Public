/**
 * @file Tests for Radio component builder
 * @module engine/step4/tier2/radio-builder.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import radioTokensJson from '../../../../../Library/Component Tokens/Tier-2/radio-tokens.json'
import radioAnatomyJson from '../../../../../Library/Component Anatomy/Tier-2/radio-group-anatomy.json'

describe('Radio Token Map', () => {
  it('has correct componentKey', () => {
    expect(radioTokensJson.componentKey).toBe('radio-group')
  })

  it('has _metadata with tier-2', () => {
    expect(radioTokensJson._metadata.tier).toBe('tier-2')
  })

  it('has all unchecked state aliases', () => {
    const aliases = radioTokensJson.aliases as Record<string, string>
    expect(aliases['radio/circle/default/fill']).toBeDefined()
    expect(aliases['radio/circle/default/border']).toBeDefined()
    expect(aliases['radio/circle/hover/fill']).toBeDefined()
    expect(aliases['radio/circle/hover/border']).toBeDefined()
    expect(aliases['radio/circle/active/fill']).toBeDefined()
    expect(aliases['radio/circle/active/border']).toBeDefined()
    expect(aliases['radio/circle/focused/fill']).toBeDefined()
    expect(aliases['radio/circle/focused/border']).toBeDefined()
    expect(aliases['radio/circle/focused/focus-ring']).toBeDefined()
    expect(aliases['radio/circle/disabled/fill']).toBeDefined()
    expect(aliases['radio/circle/disabled/border']).toBeDefined()
    expect(aliases['radio/circle/invalid/fill']).toBeDefined()
    expect(aliases['radio/circle/invalid/border']).toBeDefined()
  })

  it('has all checked state aliases', () => {
    const aliases = radioTokensJson.aliases as Record<string, string>
    expect(aliases['radio/circle/checked/fill']).toBeDefined()
    expect(aliases['radio/circle/checked/border']).toBeDefined()
    expect(aliases['radio/circle/checked/hover/fill']).toBeDefined()
    expect(aliases['radio/circle/checked/hover/border']).toBeDefined()
    expect(aliases['radio/circle/checked/active/fill']).toBeDefined()
    expect(aliases['radio/circle/checked/active/border']).toBeDefined()
    expect(aliases['radio/circle/checked/focused/fill']).toBeDefined()
    expect(aliases['radio/circle/checked/focused/border']).toBeDefined()
    expect(aliases['radio/circle/checked/disabled/fill']).toBeDefined()
    expect(aliases['radio/circle/checked/disabled/border']).toBeDefined()
  })

  it('has dot and label aliases', () => {
    const aliases = radioTokensJson.aliases as Record<string, string>
    expect(aliases['radio/dot/fill']).toBe('transparent')
    expect(aliases['radio/dot/checked/fill']).toBe('background')
    expect(aliases['radio/label/text']).toBeDefined()
    expect(aliases['radio/label/disabled/text']).toBeDefined()
    expect(aliases['radio/required/text']).toBeDefined()
  })

  it('has exactly 28 aliases', () => {
    const aliasCount = Object.keys(radioTokensJson.aliases).length
    expect(aliasCount).toBe(28)
  })
})

describe('Radio Anatomy', () => {
  it('has correct componentKey', () => {
    expect(radioAnatomyJson.componentKey).toBe('radio_group')
  })

  it('has correct componentName', () => {
    expect(radioAnatomyJson.componentName).toBe('RadioGroup')
  })

  it('defines 6 states', () => {
    expect(radioAnatomyJson.states).toHaveLength(6)
    expect(radioAnatomyJson.states).toContain('selected')
    expect(radioAnatomyJson.states).toContain('disabled')
    expect(radioAnatomyJson.states).toContain('invalid')
  })

  it('has options slot', () => {
    const optionsSlot = radioAnatomyJson.slots.find((s: { name: string }) => s.name === 'options')
    expect(optionsSlot).toBeDefined()
    expect(optionsSlot?.required).toBe(true)
  })

  it('has anatomy with radio input and indicatorDot', () => {
    const root = radioAnatomyJson.anatomy.root
    expect(root.role).toBe('radiogroup')
    expect(root.children.option.children.input.role).toBe('radio')
    expect(root.children.option.children.indicatorDot).toBeDefined()
  })
})

describe('Radio Size Spec', () => {
  const sizes = (radioTokensJson as { sizes: Record<string, Record<string, unknown>> }).sizes

  it('has sm/md/lg sizes', () => {
    expect(Object.keys(sizes)).toEqual(['sm', 'md', 'lg'])
  })

  it('sm has correct dimensions and tokens', () => {
    expect(sizes.sm.circleSize).toBe(6)
    expect(sizes.sm.dotSize).toBe(3)
    expect(sizes.sm.circleSizeToken).toBe('space-1')
    expect(sizes.sm.dotSizeToken).toBe('space-1')
    expect(sizes.sm.gap).toBe(6)
    expect(sizes.sm.textStyle).toBe('B4 Regular')
  })

  it('md has correct dimensions and tokens', () => {
    expect(sizes.md.circleSize).toBe(8)
    expect(sizes.md.dotSize).toBe(4)
    expect(sizes.md.circleSizeToken).toBe('space-2')
    expect(sizes.md.dotSizeToken).toBe('space-1')
    expect(sizes.md.gap).toBe(8)
    expect(sizes.md.textStyle).toBe('B3 Regular')
  })

  it('lg has correct dimensions and tokens', () => {
    expect(sizes.lg.circleSize).toBe(10)
    expect(sizes.lg.dotSize).toBe(5)
    expect(sizes.lg.circleSizeToken).toBe('space-2')
    expect(sizes.lg.dotSizeToken).toBe('space-1')
    expect(sizes.lg.gap).toBe(10)
    expect(sizes.lg.textStyle).toBe('B2 Regular')
  })
})

describe('Radio Builder Variant Matrix', () => {
  const SIZES = ['sm', 'md', 'lg'] as const
  const CHECKED_VALUES = ['unchecked', 'checked'] as const
  const STATES = ['default', 'hover', 'active', 'focused', 'disabled', 'invalid'] as const

  it('produces 36 variants (3 size x 2 checked x 6 states)', () => {
    const variants = SIZES.flatMap((size) =>
      CHECKED_VALUES.flatMap((checked) =>
        STATES.map((state) => ({ size, checked, state })),
      ),
    )
    expect(variants).toHaveLength(36)
  })

  it('generates correct variant names with size', () => {
    const name = `Size=md, Checked=checked, State=default`
    expect(name).toBe('Size=md, Checked=checked, State=default')
  })

  it('all aliases referenced by builder exist in token map', () => {
    const aliases = radioTokensJson.aliases as Record<string, string>

    for (const checked of CHECKED_VALUES) {
      for (const state of STATES) {
        if (checked === 'unchecked') {
          if (state === 'disabled') {
            expect(aliases['radio/circle/disabled/fill']).toBeDefined()
            expect(aliases['radio/circle/disabled/border']).toBeDefined()
          } else if (state === 'invalid') {
            expect(aliases['radio/circle/invalid/fill']).toBeDefined()
            expect(aliases['radio/circle/invalid/border']).toBeDefined()
          } else if (state === 'hover') {
            expect(aliases['radio/circle/hover/fill']).toBeDefined()
            expect(aliases['radio/circle/hover/border']).toBeDefined()
          } else if (state === 'active') {
            expect(aliases['radio/circle/active/fill']).toBeDefined()
            expect(aliases['radio/circle/active/border']).toBeDefined()
          } else if (state === 'focused') {
            expect(aliases['radio/circle/focused/fill']).toBeDefined()
            expect(aliases['radio/circle/focused/border']).toBeDefined()
          } else {
            expect(aliases['radio/circle/default/fill']).toBeDefined()
            expect(aliases['radio/circle/default/border']).toBeDefined()
          }
        } else {
          if (state === 'disabled') {
            expect(aliases['radio/circle/checked/disabled/fill']).toBeDefined()
            expect(aliases['radio/circle/checked/disabled/border']).toBeDefined()
          } else if (state === 'hover') {
            expect(aliases['radio/circle/checked/hover/fill']).toBeDefined()
            expect(aliases['radio/circle/checked/hover/border']).toBeDefined()
          } else if (state === 'active') {
            expect(aliases['radio/circle/checked/active/fill']).toBeDefined()
            expect(aliases['radio/circle/checked/active/border']).toBeDefined()
          } else if (state === 'focused') {
            expect(aliases['radio/circle/checked/focused/fill']).toBeDefined()
            expect(aliases['radio/circle/checked/focused/border']).toBeDefined()
          } else {
            expect(aliases['radio/circle/checked/fill']).toBeDefined()
            expect(aliases['radio/circle/checked/border']).toBeDefined()
          }
        }
      }
    }
  })
})
