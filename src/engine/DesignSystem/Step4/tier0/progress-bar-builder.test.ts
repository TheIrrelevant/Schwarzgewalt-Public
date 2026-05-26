/**
 * @file Tests for the ProgressBar component-set script generator
 * @module engine/step4/tier0/progress-bar-builder.test
 * @category test
 * @last-model amelia(claude-family)
 */

import { describe, expect, it } from 'vitest'
import { generateProgressBarScript } from './progress-bar-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'ProgressBar',
  componentKey: 'progress_bar',
  componentId: 'tier0-progress-bar',
  tier: 'tier-0',
  variants: {
    appearance: { default: 'default', values: ['default', 'success', 'error'] },
  },
  slots: [
    { name: 'track', type: 'container', required: true, position: 'back' },
    { name: 'value-indicator', type: 'fill', required: true, position: 'front' },
    { name: 'label', type: 'text', required: false, position: 'below' },
  ],
} as LibraryComponentAnatomy

describe('generateProgressBarScript', () => {
  it('generates a valid script string', () => {
    const script = generateProgressBarScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(100)
  })

  it('includes correct variant name format with Size and Appearance', () => {
    const script = generateProgressBarScript(MOCK_ANATOMY)
    expect(script).toContain("Size=' + size + ', Appearance=' + appearance")
  })

  it('calls combineVariants with component name ProgressBar', () => {
    const script = generateProgressBarScript(MOCK_ANATOMY)
    expect(script).toContain("combineVariants(components, 'ProgressBar')")
  })

  it('returns componentSetId and createdNodes via json.safe', () => {
    const script = generateProgressBarScript(MOCK_ANATOMY)
    expect(script).toContain('componentSetId')
    expect(script).toContain('createdNodes')
    expect(script).toContain('json.safe')
  })

  it('references progress-bar token aliases for track and indicator', () => {
    const script = generateProgressBarScript(MOCK_ANATOMY)
    expect(script).toContain('progress-bar/track/fill')
    expect(script).toContain('progress-bar/')
    expect(script).toContain('/indicator/fill')
  })

  it('creates Track and Indicator child frames', () => {
    const script = generateProgressBarScript(MOCK_ANATOMY)
    expect(script).toContain("'Track'")
    expect(script).toContain("'Indicator'")
  })
})
