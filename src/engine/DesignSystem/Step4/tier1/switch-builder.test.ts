/**
 * @file Tests for Switch component-set script generator
 * @module engine/step4/tier1/switch-builder.test
 * @category test
 * @last-updated 2026-05-02T00:00:00Z
 * @last-model amelia(claude-opus-4-6)
 * @last-change Rewrite tests for Phase 3 generateSwitchScript API (replaces buildSwitchComponentSet)
 */

import { describe, it, expect } from 'vitest'
import { generateSwitchScript } from './switch-builder'
import switchTokensJson from '../../../../../Library/Component Tokens/Tier-1/switch-tokens.json'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Switch',
  componentKey: 'switch',
  componentId: 'tier1-switch',
  sourceOfTruth: {
    designSystem: 'Atlassian Design System',
    matchType: 'mapped',
    sourceComponent: 'Toggle',
    references: [],
  },
  description: 'Switch-style toggle control',
  states: ['default', 'hover', 'active', 'focused', 'disabled'],
  variants: {
    Checked: { default: 'off', values: ['on', 'off'] },
    Size: { default: 'md', values: ['sm', 'md'] },
  },
  slots: [],
  anatomy: { root: { element: 'div' } },
}

describe('Switch Token Map', () => {
  it('has correct componentKey', () => {
    expect(switchTokensJson.componentKey).toBe('switch')
  })

  it('has track fill aliases for on and off states', () => {
    const aliases = switchTokensJson.aliases as Record<string, string>
    expect(aliases['switch/track/on/fill']).toBeDefined()
    expect(aliases['switch/track/off/fill']).toBeDefined()
  })

  it('has thumb fill alias', () => {
    const aliases = switchTokensJson.aliases as Record<string, string>
    expect(aliases['switch/thumb/fill']).toBeDefined()
  })

  it('has label text alias', () => {
    const aliases = switchTokensJson.aliases as Record<string, string>
    expect(aliases['switch/label/text']).toBeDefined()
  })

  it('has disabled state aliases', () => {
    const aliases = switchTokensJson.aliases as Record<string, string>
    expect(aliases['switch/track/disabled/fill']).toBeDefined()
    expect(aliases['switch/thumb/disabled/fill']).toBeDefined()
    expect(aliases['switch/label/disabled/text']).toBeDefined()
  })
})

describe('generateSwitchScript', () => {
  it('returns a non-empty string', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(0)
  })

  it('embeds checked values on and off', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain("'on'")
    expect(script).toContain("'off'")
  })

  it('embeds size variants sm and md', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain("'sm'")
    expect(script).toContain("'md'")
  })

  it('embeds all 5 state values', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain("'default'")
    expect(script).toContain("'hover'")
    expect(script).toContain("'active'")
    expect(script).toContain("'focused'")
    expect(script).toContain("'disabled'")
  })

  it('calls combineVariants with Switch name', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain('combineVariants')
    expect(script).toContain("'Switch'")
  })

  it('creates track and thumb frames', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain("name: 'Track'")
    expect(script).toContain("name: 'Thumb'")
  })

  it('binds fill tokens for track, thumb, and label', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain('bindFill')
    expect(script).toContain('switch/track/')
    expect(script).toContain('switch/thumb/')
    expect(script).toContain('switch/label/')
  })

  it('adds Label TEXT and Show Label BOOLEAN properties', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain("'Label'")
    expect(script).toContain("'TEXT'")
    expect(script).toContain("'Show Label'")
    expect(script).toContain("'BOOLEAN'")
  })

  it('applies focus ring on focused state', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain('setStroke')
    expect(script).toContain('border-width-thick')
  })

  it('binds corner radius for pill shape', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain('bindCornerRadius')
    expect(script).toContain('corner-full')
  })

  it('uses bindSpacing for size tokens', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain('bindSpacing')
  })

  it('sets property references for label nodes', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain('setReference')
    expect(script).toContain("'characters'")
    expect(script).toContain("'visible'")
  })

  it('returns json.safe result with componentSetId', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain('json.safe')
    expect(script).toContain('componentSetId')
  })

  it('disables clipsContent on root components', () => {
    const script = generateSwitchScript(MOCK_ANATOMY)
    expect(script).toContain('clipsContent = false')
  })
})
