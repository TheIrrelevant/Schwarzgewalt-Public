/**
 * @file Tests for Link component-set script generator
 * @module engine/step4/tier1/link-builder.test
 * @category test
 * @last-updated 2026-05-02T00:00:00Z
 * @last-model amelia(claude-opus-4-6)
 * @last-change Rewrite tests for Phase 3 generateLinkScript API (replaces buildLinkComponentSet)
 */

import { describe, it, expect } from 'vitest'
import { generateLinkScript } from './link-builder'
import linkTokensJson from '../../../../../Library/Component Tokens/Tier-1/link-tokens.json'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Link',
  componentKey: 'link',
  componentId: 'tier1-link',
  sourceOfTruth: {
    designSystem: 'Atlassian Design System',
    matchType: 'mapped',
    sourceComponent: 'Link',
    references: [],
  },
  description: 'Inline hyperlink with underline decoration',
  states: ['default', 'hover', 'active', 'focused', 'visited', 'disabled'],
  variants: {
    Appearance: { default: 'default', values: ['default', 'subtle', 'inverse'] },
  },
  slots: [],
  anatomy: { root: { element: 'a' } },
}

describe('Link Token Map', () => {
  it('has correct componentKey', () => {
    expect(linkTokensJson.componentKey).toBe('link')
  })

  it('has text color aliases for each appearance', () => {
    const aliases = linkTokensJson.aliases as Record<string, string>
    expect(aliases['link/default/text']).toBeDefined()
    expect(aliases['link/subtle/text']).toBeDefined()
    expect(aliases['link/inverse/text']).toBeDefined()
  })

  it('has icon aliases', () => {
    const aliases = linkTokensJson.aliases as Record<string, string>
    expect(aliases['link/default/icon']).toBeDefined()
  })
})

describe('generateLinkScript', () => {
  it('returns a non-empty string', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(0)
  })

  it('embeds all 3 appearance values', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain("'default'")
    expect(script).toContain("'subtle'")
    expect(script).toContain("'inverse'")
  })

  it('embeds all 6 state values', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain("'default'")
    expect(script).toContain("'hover'")
    expect(script).toContain("'active'")
    expect(script).toContain("'focused'")
    expect(script).toContain("'visited'")
    expect(script).toContain("'disabled'")
  })

  it('calls combineVariants with Link name', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('combineVariants')
    expect(script).toContain("'Link'")
  })

  it('adds Label TEXT property', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain("'Label'")
    expect(script).toContain("'TEXT'")
  })

  it('adds Show External Icon BOOLEAN property', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain("'Show External Icon'")
    expect(script).toContain("'BOOLEAN'")
  })

  it('applies underline text decoration', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('UNDERLINE')
  })

  it('binds fill tokens for text colors', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('bindFill')
    expect(script).toContain('link/')
  })

  it('applies focus ring on focused state', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('setStroke')
    expect(script).toContain('border-width-thick')
  })

  it('uses findComponent for external icon', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('findComponent')
    expect(script).toContain('external-link')
  })

  it('uses makeInstance for external icon instances', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('makeInstance')
  })

  it('binds icon size token', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('icon-sm')
  })

  it('sets property references for label and icon visibility', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('setReference')
    expect(script).toContain("'characters'")
    expect(script).toContain("'visible'")
  })

  it('handles inverse appearance with dark background', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('inverse')
    expect(script).toContain('neutral-800')
  })

  it('returns json.safe result with componentSetId', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('json.safe')
    expect(script).toContain('componentSetId')
  })

  it('disables clipsContent on root components', () => {
    const script = generateLinkScript(MOCK_ANATOMY)
    expect(script).toContain('clipsContent = false')
  })
})
