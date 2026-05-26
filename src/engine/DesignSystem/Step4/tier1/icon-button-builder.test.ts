/**
 * @file Tests for IconButton component-set script generator
 * @module engine/step4/tier1/icon-button-builder.test
 * @category test
 * @last-updated 2026-05-02T00:00:00Z
 * @last-model amelia(claude-opus-4-6)
 * @last-change Rewrite tests for Phase 3 generateIconButtonScript API (replaces buildIconButtonComponentSet)
 */

import { describe, it, expect } from 'vitest'
import { generateIconButtonScript } from './icon-button-builder'
import iconButtonTokensJson from '../../../../../Library/Component Tokens/Tier-1/icon-button-tokens.json'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'IconButton',
  componentKey: 'icon_button',
  componentId: 'tier1-icon-button',
  sourceOfTruth: {
    designSystem: 'Atlassian Design System',
    matchType: 'mapped',
    sourceComponent: 'IconButton',
    references: [],
  },
  description: 'Icon-only button with shape variants',
  states: ['default', 'hover', 'active', 'focused', 'disabled', 'loading'],
  variants: {
    Size: { default: 'md', values: ['sm', 'md', 'lg'] },
    Appearance: { default: 'default', values: ['default', 'primary', 'danger', 'warning', 'info', 'success', 'subtle'] },
    Outline: { default: 'false', values: ['false', 'true'] },
    Shape: { default: 'square', values: ['square', 'circle'] },
  },
  slots: [],
  anatomy: { root: { element: 'button' } },
}

describe('IconButton Token Map', () => {
  it('has correct componentKey', () => {
    expect(iconButtonTokensJson.componentKey).toBe('icon-button')
  })

  it('has size definitions for sm, md, lg', () => {
    const sizes = iconButtonTokensJson.sizes as Record<string, unknown>
    expect(sizes['sm']).toBeDefined()
    expect(sizes['md']).toBeDefined()
    expect(sizes['lg']).toBeDefined()
  })

  it('has fill aliases for default and primary appearances', () => {
    const aliases = iconButtonTokensJson.aliases as Record<string, string>
    expect(aliases['icon-button/default/fill']).toBeDefined()
    expect(aliases['icon-button/primary/fill']).toBeDefined()
  })
})

describe('generateIconButtonScript', () => {
  it('returns a non-empty string', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(0)
  })

  it('embeds all 3 size values', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain("'sm'")
    expect(script).toContain("'md'")
    expect(script).toContain("'lg'")
  })

  it('embeds all 7 appearance values', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain("'default'")
    expect(script).toContain("'primary'")
    expect(script).toContain("'danger'")
    expect(script).toContain("'warning'")
    expect(script).toContain("'info'")
    expect(script).toContain("'success'")
    expect(script).toContain("'subtle'")
  })

  it('embeds outline axis with true and false', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('OUTLINES')
    expect(script).toContain('false')
    expect(script).toContain('true')
  })

  it('embeds shape axis with square and circle', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain("'square'")
    expect(script).toContain("'circle'")
  })

  it('embeds all 6 state values including loading', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain("'default'")
    expect(script).toContain("'hover'")
    expect(script).toContain("'active'")
    expect(script).toContain("'focused'")
    expect(script).toContain("'disabled'")
    expect(script).toContain("'loading'")
  })

  it('calls combineVariants with IconButton name', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('combineVariants')
    expect(script).toContain("'IconButton'")
  })

  it('creates INSTANCE_SWAP property for icon', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain("'Icon'")
    expect(script).toContain("'INSTANCE_SWAP'")
  })

  it('uses findComponent to resolve icon assets', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('findComponent')
  })

  it('handles loading state with spinner', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('loading')
    expect(script).toContain('spinner')
  })

  it('binds fill tokens via bindFill', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('bindFill')
    expect(script).toContain('icon-button/')
  })

  it('applies focus ring on focused state', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('setStroke')
    expect(script).toContain('border-width-thick')
  })

  it('binds corner radius for circle and square shapes', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('bindCornerRadius')
    expect(script).toContain('corner-full')
    expect(script).toContain('corner-sm')
  })

  it('uses makeInstance for icon instances', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('makeInstance')
  })

  it('binds icon size tokens', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('icon-sm')
    expect(script).toContain('icon-md')
    expect(script).toContain('icon-lg')
  })

  it('sets property references for icon swap', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('setReference')
    expect(script).toContain("'mainComponent'")
  })

  it('returns json.safe result with componentSetId', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('json.safe')
    expect(script).toContain('componentSetId')
  })

  it('disables clipsContent on root components', () => {
    const script = generateIconButtonScript(MOCK_ANATOMY)
    expect(script).toContain('clipsContent = false')
  })
})
