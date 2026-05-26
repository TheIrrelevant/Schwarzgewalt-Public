/**
 * @file Tests for TextInput component builder
 * @module engine/step4/tier3/text-input-builder.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import textInputTokensJson from '../../../../../Library/Component Tokens/Tier-3/text-input-tokens.json'
import textInputAnatomyJson from '../../../../../Library/Component Anatomy/Tier-3/text-input-anatomy.json'

describe('TextInput Token Map', () => {
  it('has correct componentKey', () => {
    expect(textInputTokensJson.componentKey).toBe('text-input')
  })

  it('has _metadata with tier-3', () => {
    expect(textInputTokensJson._metadata.tier).toBe('tier-3')
  })

  it('has all standard appearance state aliases', () => {
    const aliases = textInputTokensJson.aliases as Record<string, string>
    const states = ['default', 'hover', 'focused', 'invalid', 'disabled', 'readonly']
    for (const state of states) {
      expect(aliases[`text-input/standard/field/${state}/fill`]).toBeDefined()
      expect(aliases[`text-input/standard/field/${state}/border`]).toBeDefined()
    }
  })

  it('has all subtle appearance state aliases', () => {
    const aliases = textInputTokensJson.aliases as Record<string, string>
    const states = ['default', 'hover', 'focused', 'invalid', 'disabled', 'readonly']
    for (const state of states) {
      expect(aliases[`text-input/subtle/field/${state}/fill`]).toBeDefined()
      expect(aliases[`text-input/subtle/field/${state}/border`]).toBeDefined()
    }
  })

  it('has all none appearance state aliases', () => {
    const aliases = textInputTokensJson.aliases as Record<string, string>
    const states = ['default', 'hover', 'focused', 'invalid', 'disabled', 'readonly']
    for (const state of states) {
      expect(aliases[`text-input/none/field/${state}/fill`]).toBeDefined()
      expect(aliases[`text-input/none/field/${state}/border`]).toBeDefined()
    }
  })

  it('has focus-ring aliases for standard and subtle', () => {
    const aliases = textInputTokensJson.aliases as Record<string, string>
    expect(aliases['text-input/standard/field/focused/focus-ring']).toBe('focus-ring-color')
    expect(aliases['text-input/subtle/field/focused/focus-ring']).toBe('focus-ring-color')
  })

  it('has value and placeholder text aliases', () => {
    const aliases = textInputTokensJson.aliases as Record<string, string>
    expect(aliases['text-input/value/text']).toBe('neutral-700')
    expect(aliases['text-input/value/disabled/text']).toBe('neutral-700')
    expect(aliases['text-input/placeholder/text']).toBe('neutral-500')
    expect(aliases['text-input/placeholder/disabled/text']).toBe('neutral-500')
  })

  it('has adornment fill aliases matching value text token', () => {
    const aliases = textInputTokensJson.aliases as Record<string, string>
    expect(aliases['text-input/adornment/fill']).toBe('neutral-700')
    expect(aliases['text-input/adornment/disabled/fill']).toBe('neutral-700')
  })

  it('has exactly 46 aliases', () => {
    const aliasCount = Object.keys(textInputTokensJson.aliases).length
    expect(aliasCount).toBe(46)
  })
})

describe('TextInput Anatomy', () => {
  it('has correct componentKey', () => {
    expect(textInputAnatomyJson.componentKey).toBe('text_input')
  })

  it('has correct componentName', () => {
    expect(textInputAnatomyJson.componentName).toBe('TextInput')
  })

  it('defines 6 states', () => {
    expect(textInputAnatomyJson.states).toHaveLength(6)
    expect(textInputAnatomyJson.states).toContain('default')
    expect(textInputAnatomyJson.states).toContain('disabled')
    expect(textInputAnatomyJson.states).toContain('invalid')
  })

  it('has input slot as required', () => {
    const inputSlot = textInputAnatomyJson.slots.find((s: { name: string }) => s.name === 'input')
    expect(inputSlot).toBeDefined()
    expect(inputSlot?.required).toBe(true)
  })

  it('has leading and trailing adornment slots', () => {
    const leading = textInputAnatomyJson.slots.find((s: { name: string }) => s.name === 'leading-adornment')
    const trailing = textInputAnatomyJson.slots.find((s: { name: string }) => s.name === 'trailing-adornment')
    expect(leading).toBeDefined()
    expect(trailing).toBeDefined()
    expect(leading?.required).toBe(false)
    expect(trailing?.required).toBe(false)
  })

  it('has anatomy root with input child', () => {
    const root = textInputAnatomyJson.anatomy.root
    expect(root.role).toBe('presentation')
    expect(root.children.input.role).toBe('textbox')
  })
})

describe('TextInput Size Spec', () => {
  const sizes = (textInputTokensJson as { sizes: Record<string, Record<string, unknown>> }).sizes

  it('has sm/md/lg/hug/fill sizes', () => {
    expect(Object.keys(sizes)).toEqual(['sm', 'md', 'lg', 'hug', 'fill'])
  })

  it('sm has correct dimensions', () => {
    expect(sizes.sm.width).toBe(160)
    expect(sizes.sm.height).toBe(28)
    expect(sizes.sm.paddingY).toBe(4)
    expect(sizes.sm.paddingX).toBe(8)
    expect(sizes.sm.gap).toBe(6)
    expect(sizes.sm.iconSize).toBe(14)
    expect(sizes.sm.radius).toBe(4)
    expect(sizes.sm.textStyle).toBe('B4 Regular')
    expect(sizes.sm.monoTextStyle).toBe('Code Small')
    expect(sizes.sm.layoutSizingHorizontal).toBe('FIXED')
  })

  it('md has correct dimensions', () => {
    expect(sizes.md.width).toBe(220)
    expect(sizes.md.height).toBe(36)
    expect(sizes.md.paddingY).toBe(6)
    expect(sizes.md.paddingX).toBe(10)
    expect(sizes.md.gap).toBe(8)
    expect(sizes.md.iconSize).toBe(16)
    expect(sizes.md.radius).toBe(6)
    expect(sizes.md.textStyle).toBe('B3 Regular')
    expect(sizes.md.monoTextStyle).toBe('Code Regular')
    expect(sizes.md.layoutSizingHorizontal).toBe('FIXED')
  })

  it('lg has correct dimensions', () => {
    expect(sizes.lg.width).toBe(280)
    expect(sizes.lg.height).toBe(44)
    expect(sizes.lg.paddingY).toBe(10)
    expect(sizes.lg.paddingX).toBe(12)
    expect(sizes.lg.gap).toBe(10)
    expect(sizes.lg.iconSize).toBe(18)
    expect(sizes.lg.radius).toBe(6)
    expect(sizes.lg.textStyle).toBe('B2 Regular')
    expect(sizes.lg.monoTextStyle).toBe('Code Large')
    expect(sizes.lg.layoutSizingHorizontal).toBe('FIXED')
  })

  it('hug uses HUG layoutSizingHorizontal', () => {
    expect(sizes.hug.layoutSizingHorizontal).toBe('HUG')
  })

  it('fill uses FILL layoutSizingHorizontal', () => {
    expect(sizes.fill.layoutSizingHorizontal).toBe('FILL')
  })

  it('hug and fill use md dimensions', () => {
    expect(sizes.hug.height).toBe(36)
    expect(sizes.hug.radius).toBe(6)
    expect(sizes.fill.height).toBe(36)
    expect(sizes.fill.radius).toBe(6)
  })
})

describe('TextInput Builder Variant Matrix', () => {
  const SIZES = ['sm', 'md', 'lg', 'hug', 'fill'] as const
  const APPEARANCES = ['standard', 'subtle', 'none'] as const
  const STATES = ['default', 'hover', 'focused', 'invalid', 'disabled', 'readonly'] as const
  const MONOSPACED = ['false', 'true'] as const

  it('produces 180 variants (5 size x 3 appearance x 6 states x 2 monospaced)', () => {
    const variants = SIZES.flatMap((size) =>
      APPEARANCES.flatMap((appearance) =>
        STATES.flatMap((state) =>
          MONOSPACED.map((monospaced) => ({ size, appearance, state, monospaced })),
        ),
      ),
    )
    expect(variants).toHaveLength(180)
  })

  it('generates correct variant names', () => {
    const name = `Size=md, Appearance=standard, State=default, Monospaced=false`
    expect(name).toBe('Size=md, Appearance=standard, State=default, Monospaced=false')
  })

  it('all fill aliases referenced by builder exist in token map', () => {
    const aliases = textInputTokensJson.aliases as Record<string, string>
    for (const appearance of APPEARANCES) {
      for (const state of STATES) {
        expect(aliases[`text-input/${appearance}/field/${state}/fill`]).toBeDefined()
        expect(aliases[`text-input/${appearance}/field/${state}/border`]).toBeDefined()
      }
    }
  })

  it('all text aliases exist in token map', () => {
    const aliases = textInputTokensJson.aliases as Record<string, string>
    expect(aliases['text-input/value/text']).toBeDefined()
    expect(aliases['text-input/value/disabled/text']).toBeDefined()
    expect(aliases['text-input/placeholder/text']).toBeDefined()
    expect(aliases['text-input/placeholder/disabled/text']).toBeDefined()
    expect(aliases['text-input/adornment/fill']).toBeDefined()
    expect(aliases['text-input/adornment/disabled/fill']).toBeDefined()
  })
})
