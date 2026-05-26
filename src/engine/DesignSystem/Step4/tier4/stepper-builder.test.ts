/**
 * @file Stepper builder unit tests — token map, anatomy, variant matrix, script generator
 * @module engine/step4/tier4/stepper-builder.test
 * @category test
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Initial test file for use_figma script generator pattern (Phase 3 migration)
 */

import { describe, it, expect } from 'vitest'
import stepperTokensJson from '../../../../../Library/Component Tokens/Tier-4/stepper-tokens.json'
import stepperAnatomyJson from '../../../../../Library/Component Anatomy/Tier-4/stepper-anatomy.json'
import { generateStepperScript } from './stepper-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Stepper',
  componentKey: 'stepper',
  componentId: 'tier4-stepper',
  states: [],
  variants: {},
  slots: [],
  anatomy: { root: { element: 'nav', role: 'navigation' } },
}

describe('Stepper Token Map', () => {
  it('has correct componentKey', () => {
    expect(stepperTokensJson.componentKey).toBe('stepper')
  })

  it('has _metadata with tier-4', () => {
    expect(stepperTokensJson._metadata.tier).toBe('tier-4')
  })

  it('has class composite', () => {
    expect(stepperTokensJson.class).toBe('composite')
  })

  it('has indicator fill aliases for current, visited, unvisited', () => {
    const aliases = stepperTokensJson.aliases as Record<string, string>
    expect(aliases['stepper/indicator/current']).toBe('info-500')
    expect(aliases['stepper/indicator/visited']).toBe('neutral-500')
    expect(aliases['stepper/indicator/unvisited']).toBe('neutral-700')
  })

  it('has connector aliases for visited and unvisited', () => {
    const aliases = stepperTokensJson.aliases as Record<string, string>
    expect(aliases['stepper/connector/visited']).toBe('neutral-500')
    expect(aliases['stepper/connector/unvisited']).toBe('neutral-700')
  })

  it('has label color aliases for current, visited, unvisited', () => {
    const aliases = stepperTokensJson.aliases as Record<string, string>
    expect(aliases['stepper/label/current']).toBe('info-500')
    expect(aliases['stepper/label/visited']).toBe('color-dark')
    expect(aliases['stepper/label/unvisited']).toBe('neutral-400')
  })

  it('has exactly 8 aliases', () => {
    const aliasCount = Object.keys(stepperTokensJson.aliases).length
    expect(aliasCount).toBe(8)
  })

  it('has 5 slots for Button dependency', () => {
    const slotKeys = Object.keys(stepperTokensJson.slots)
    expect(slotKeys).toHaveLength(5)
    expect(slotKeys).toEqual(['Step1Slot', 'Step2Slot', 'Step3Slot', 'Step4Slot', 'Step5Slot'])
  })

  it('all slots reference button component with subtle appearance', () => {
    for (const slot of Object.values(stepperTokensJson.slots)) {
      expect(slot.component).toBe('button')
      expect(slot.defaultVariant.Appearance).toBe('subtle')
      expect(slot.defaultVariant.Size).toBe('sm')
    }
  })
})

describe('Stepper Anatomy', () => {
  it('has correct componentKey', () => {
    expect(stepperAnatomyJson.componentKey).toBe('stepper')
  })

  it('has correct componentName', () => {
    expect(stepperAnatomyJson.componentName).toBe('Stepper')
  })

  it('has Progress as variant axis', () => {
    expect(stepperTokensJson.variantAxes).toContain('Progress')
  })
})

describe('Stepper Variant Matrix', () => {
  const PROGRESS_VARIANTS = ['start', 'middle', 'end'] as const

  it('produces 3 Progress variants', () => {
    const variants = Object.keys(stepperTokensJson.variants)
    expect(variants).toHaveLength(3)
    expect(variants).toEqual([...PROGRESS_VARIANTS])
  })

  it('start variant has step 1 current, rest unvisited', () => {
    const steps = stepperTokensJson.variants.start.steps
    expect(steps['1']).toBe('current')
    expect(steps['2']).toBe('unvisited')
    expect(steps['3']).toBe('unvisited')
    expect(steps['4']).toBe('unvisited')
    expect(steps['5']).toBe('unvisited')
  })

  it('middle variant has steps 1-2 visited, step 3 current, steps 4-5 unvisited', () => {
    const steps = stepperTokensJson.variants.middle.steps
    expect(steps['1']).toBe('visited')
    expect(steps['2']).toBe('visited')
    expect(steps['3']).toBe('current')
    expect(steps['4']).toBe('unvisited')
    expect(steps['5']).toBe('unvisited')
  })

  it('end variant has steps 1-4 visited, step 5 current', () => {
    const steps = stepperTokensJson.variants.end.steps
    expect(steps['1']).toBe('visited')
    expect(steps['2']).toBe('visited')
    expect(steps['3']).toBe('visited')
    expect(steps['4']).toBe('visited')
    expect(steps['5']).toBe('current')
  })

  it('every step state is one of current, visited, unvisited', () => {
    const validStates = new Set(['current', 'visited', 'unvisited'])
    for (const variant of Object.values(stepperTokensJson.variants)) {
      for (const state of Object.values(variant.steps)) {
        expect(validStates.has(state)).toBe(true)
      }
    }
  })

  it('each variant has exactly one current step', () => {
    for (const variant of Object.values(stepperTokensJson.variants)) {
      const currentCount = Object.values(variant.steps).filter(s => s === 'current').length
      expect(currentCount).toBe(1)
    }
  })
})

describe('generateStepperScript', () => {
  it('returns a non-empty string', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(0)
  })

  it('embeds all 3 progress variants', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain("'start'")
    expect(script).toContain("'middle'")
    expect(script).toContain("'end'")
  })

  it('defines 5 steps per variant', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('STEP_COUNT = 5')
  })

  it('calls combineVariants to create component set', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('combineVariants')
    expect(script).toContain("'Stepper'")
  })

  it('resolves Button dependency via findComponentSet', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain("findComponentSet('Button')")
  })

  it('uses makeInstance for Button label instances', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('makeInstance(btnVariant')
  })

  it('binds indicator fill tokens for current, visited, unvisited', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('stepper/indicator/current')
    expect(script).toContain('stepper/indicator/visited')
    expect(script).toContain('stepper/indicator/unvisited')
  })

  it('binds connector tokens for visited and unvisited', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('stepper/connector/visited')
    expect(script).toContain('stepper/connector/unvisited')
  })

  it('uses bindFill for indicator and connector token binding', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('bindFill')
  })

  it('uses bindStroke for unvisited indicator stroke', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('bindStroke')
  })

  it('creates ellipse for indicator (not rectangle)', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('figma.createEllipse()')
  })

  it('binds spacing tokens for layout', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain("bindSpacing")
    expect(script).toContain("'space-2'")
    expect(script).toContain("'space-4'")
  })

  it('disables clipsContent on root components', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('clipsContent = false')
  })

  it('returns json.safe result with componentSetId', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('json.safe')
    expect(script).toContain('componentSetId')
  })

  it('hides leading/trailing icons on Button instances', () => {
    const script = generateStepperScript(MOCK_ANATOMY)
    expect(script).toContain('leading')
    expect(script).toContain('trailing')
    expect(script).toContain('setProperties')
  })
})
