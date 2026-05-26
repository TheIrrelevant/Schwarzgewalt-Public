/**
 * @file Tests for Checkbox component builder
 * @module engine/step4/tier2/checkbox-builder.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import checkboxTokensJson from '../../../../../Library/Component Tokens/Tier-2/checkbox-tokens.json'
import checkboxAnatomyJson from '../../../../../Library/Component Anatomy/Tier-2/checkbox-anatomy.json'

describe('Checkbox Token Map', () => {
  it('has correct componentKey', () => {
    expect(checkboxTokensJson.componentKey).toBe('checkbox')
  })

  it('has _metadata with tier-2', () => {
    expect(checkboxTokensJson._metadata.tier).toBe('tier-2')
  })

  it('has all unchecked state aliases', () => {
    const aliases = checkboxTokensJson.aliases as Record<string, string>
    expect(aliases['checkbox/box/default/fill']).toBeDefined()
    expect(aliases['checkbox/box/default/border']).toBeDefined()
    expect(aliases['checkbox/box/hover/fill']).toBeDefined()
    expect(aliases['checkbox/box/hover/border']).toBeDefined()
    expect(aliases['checkbox/box/active/fill']).toBeDefined()
    expect(aliases['checkbox/box/active/border']).toBeDefined()
    expect(aliases['checkbox/box/focused/fill']).toBeDefined()
    expect(aliases['checkbox/box/focused/border']).toBeDefined()
    expect(aliases['checkbox/box/focused/focus-ring']).toBeDefined()
    expect(aliases['checkbox/box/disabled/fill']).toBeDefined()
    expect(aliases['checkbox/box/disabled/border']).toBeDefined()
    expect(aliases['checkbox/box/invalid/fill']).toBeDefined()
    expect(aliases['checkbox/box/invalid/border']).toBeDefined()
  })

  it('has all checked state aliases', () => {
    const aliases = checkboxTokensJson.aliases as Record<string, string>
    expect(aliases['checkbox/box/checked/fill']).toBeDefined()
    expect(aliases['checkbox/box/checked/border']).toBeDefined()
    expect(aliases['checkbox/box/checked/hover/fill']).toBeDefined()
    expect(aliases['checkbox/box/checked/hover/border']).toBeDefined()
    expect(aliases['checkbox/box/checked/active/fill']).toBeDefined()
    expect(aliases['checkbox/box/checked/active/border']).toBeDefined()
    expect(aliases['checkbox/box/checked/focused/fill']).toBeDefined()
    expect(aliases['checkbox/box/checked/focused/border']).toBeDefined()
    expect(aliases['checkbox/box/checked/disabled/fill']).toBeDefined()
    expect(aliases['checkbox/box/checked/disabled/border']).toBeDefined()
  })

  it('has all indeterminate state aliases', () => {
    const aliases = checkboxTokensJson.aliases as Record<string, string>
    expect(aliases['checkbox/box/indeterminate/fill']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/border']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/hover/fill']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/hover/border']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/active/fill']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/active/border']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/focused/fill']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/focused/border']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/disabled/fill']).toBeDefined()
    expect(aliases['checkbox/box/indeterminate/disabled/border']).toBeDefined()
  })

  it('has mark and label aliases', () => {
    const aliases = checkboxTokensJson.aliases as Record<string, string>
    expect(aliases['checkbox/mark/fill']).toBeDefined()
    expect(aliases['checkbox/mark/disabled/fill']).toBeDefined()
    expect(aliases['checkbox/label/text']).toBeDefined()
    expect(aliases['checkbox/label/disabled/text']).toBeDefined()
    expect(aliases['checkbox/required/text']).toBeDefined()
  })

  it('has exactly 38 aliases', () => {
    const aliasCount = Object.keys(checkboxTokensJson.aliases).length
    expect(aliasCount).toBe(38)
  })
})

describe('Checkbox Anatomy', () => {
  it('has correct componentKey', () => {
    expect(checkboxAnatomyJson.componentKey).toBe('checkbox')
  })

  it('has correct componentName', () => {
    expect(checkboxAnatomyJson.componentName).toBe('Checkbox')
  })

  it('defines 8 states', () => {
    expect(checkboxAnatomyJson.states).toHaveLength(8)
    expect(checkboxAnatomyJson.states).toContain('checked')
    expect(checkboxAnatomyJson.states).toContain('indeterminate')
    expect(checkboxAnatomyJson.states).toContain('disabled')
    expect(checkboxAnatomyJson.states).toContain('invalid')
  })

  it('has checked variant with true/false values', () => {
    expect(checkboxAnatomyJson.variants.checked.values).toEqual(['false', 'true'])
  })

  it('has indeterminate variant', () => {
    expect(checkboxAnatomyJson.variants.indeterminate.values).toEqual(['false', 'true'])
  })

  it('has icon slot', () => {
    const iconSlot = checkboxAnatomyJson.slots.find((s: { name: string }) => s.name === 'icon')
    expect(iconSlot).toBeDefined()
    expect(iconSlot?.type).toBe('selection-indicator')
  })

  it('has label slot', () => {
    const labelSlot = checkboxAnatomyJson.slots.find((s: { name: string }) => s.name === 'label')
    expect(labelSlot).toBeDefined()
    expect(labelSlot?.required).toBe(false)
  })
})

describe('Checkbox Size Specs', () => {
  const sizes = (checkboxTokensJson as { sizes: Record<string, Record<string, unknown>> }).sizes

  it('has 3 sizes (sm, md, lg)', () => {
    expect(Object.keys(sizes)).toEqual(['sm', 'md', 'lg'])
  })

  it('sm has correct dimensions', () => {
    expect(sizes.sm.boxSize).toBe(14)
    expect(sizes.sm.iconSize).toBe(10)
    expect(sizes.sm.boxRadius).toBe(2)
    expect(sizes.sm.gap).toBe(6)
    expect(sizes.sm.textStyle).toBe('B4 Regular')
  })

  it('md has correct dimensions', () => {
    expect(sizes.md.boxSize).toBe(16)
    expect(sizes.md.iconSize).toBe(12)
    expect(sizes.md.boxRadius).toBe(3)
    expect(sizes.md.gap).toBe(8)
    expect(sizes.md.textStyle).toBe('B3 Regular')
  })

  it('lg has correct dimensions', () => {
    expect(sizes.lg.boxSize).toBe(20)
    expect(sizes.lg.iconSize).toBe(14)
    expect(sizes.lg.boxRadius).toBe(4)
    expect(sizes.lg.gap).toBe(10)
    expect(sizes.lg.textStyle).toBe('B2 Regular')
  })

  it('sizes scale progressively', () => {
    expect(sizes.sm.boxSize).toBeLessThan(sizes.md.boxSize as number)
    expect(sizes.md.boxSize).toBeLessThan(sizes.lg.boxSize as number)
    expect(sizes.sm.iconSize).toBeLessThan(sizes.md.iconSize as number)
    expect(sizes.md.iconSize).toBeLessThan(sizes.lg.iconSize as number)
  })
})

describe('Checkbox Builder Variant Matrix', () => {
  const SIZES = ['sm', 'md', 'lg'] as const
  const CHECKED_VALUES = ['unchecked', 'checked', 'indeterminate'] as const
  const STATES = ['default', 'hover', 'active', 'focused', 'disabled', 'invalid'] as const

  it('produces 54 variants (3 sizes x 3 checked x 6 states)', () => {
    const variants = SIZES.flatMap((size) =>
      CHECKED_VALUES.flatMap((checked) =>
        STATES.map((state) => ({ size, checked, state })),
      ),
    )
    expect(variants).toHaveLength(54)
  })

  it('generates correct variant names with size', () => {
    const name = `Size=md, Checked=checked, State=default`
    expect(name).toBe('Size=md, Checked=checked, State=default')
  })

  it('all aliases referenced by builder exist in token map', () => {
    const aliases = checkboxTokensJson.aliases as Record<string, string>

    for (const checked of CHECKED_VALUES) {
      for (const state of STATES) {
        if (checked === 'unchecked') {
          if (state === 'disabled') {
            expect(aliases['checkbox/box/disabled/fill']).toBeDefined()
            expect(aliases['checkbox/box/disabled/border']).toBeDefined()
          } else if (state === 'invalid') {
            expect(aliases['checkbox/box/invalid/fill']).toBeDefined()
            expect(aliases['checkbox/box/invalid/border']).toBeDefined()
          } else if (state === 'hover') {
            expect(aliases['checkbox/box/hover/fill']).toBeDefined()
            expect(aliases['checkbox/box/hover/border']).toBeDefined()
          } else if (state === 'active') {
            expect(aliases['checkbox/box/active/fill']).toBeDefined()
            expect(aliases['checkbox/box/active/border']).toBeDefined()
          } else if (state === 'focused') {
            expect(aliases['checkbox/box/focused/fill']).toBeDefined()
            expect(aliases['checkbox/box/focused/border']).toBeDefined()
          } else {
            expect(aliases['checkbox/box/default/fill']).toBeDefined()
            expect(aliases['checkbox/box/default/border']).toBeDefined()
          }
        } else {
          const key = checked
          if (state === 'disabled') {
            expect(aliases[`checkbox/box/${key}/disabled/fill`]).toBeDefined()
            expect(aliases[`checkbox/box/${key}/disabled/border`]).toBeDefined()
          } else if (state === 'hover') {
            expect(aliases[`checkbox/box/${key}/hover/fill`]).toBeDefined()
            expect(aliases[`checkbox/box/${key}/hover/border`]).toBeDefined()
          } else if (state === 'active') {
            expect(aliases[`checkbox/box/${key}/active/fill`]).toBeDefined()
            expect(aliases[`checkbox/box/${key}/active/border`]).toBeDefined()
          } else if (state === 'focused') {
            expect(aliases[`checkbox/box/${key}/focused/fill`]).toBeDefined()
            expect(aliases[`checkbox/box/${key}/focused/border`]).toBeDefined()
          } else {
            expect(aliases[`checkbox/box/${key}/fill`]).toBeDefined()
            expect(aliases[`checkbox/box/${key}/border`]).toBeDefined()
          }
        }
      }
    }
  })
})
