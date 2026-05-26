/**
 * @file Tests for alias-builder — selector grouping, semantic naming, width+height merge logic,
 *       snap result consumption (auto-snap + override path), Figma path construction.
 * @module engine/custom-component/phase3-content/alias-builder.test
 * @category test
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 — initial coverage for Faz 1
 */

import { describe, it, expect } from 'vitest'
import { buildAliasMap, type AliasEntry } from './alias-builder'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'

const TOKENS: readonly SystemTokenManifestEntry[] = [
  // Colors
  { id: 'surface', name: 'surface', type: 'color', value: '#f4f4f4', collection: 'color' },
  { id: 'color-dark', name: 'color-dark', type: 'color', value: '#0a0a0a', collection: 'color' },
  { id: 'primary-300', name: 'primary-300', type: 'color', value: '#888888', collection: 'color' },
  { id: 'primary-400', name: 'primary-400', type: 'color', value: '#cccccc', collection: 'color' },
  // Numerics
  { id: 'space-1', name: 'space-1', type: 'number', value: 8, collection: 'spacing' },
  { id: 'space-2', name: 'space-2', type: 'number', value: 16, collection: 'spacing' },
  { id: 'space-11', name: 'space-11', type: 'number', value: 88, collection: 'spacing' },
  { id: 'size-md', name: 'size-md', type: 'number', value: 320, collection: 'sizing' },
  { id: 'size-lg', name: 'size-lg', type: 'number', value: 400, collection: 'sizing' },
  { id: 'corner-md', name: 'corner-md', type: 'number', value: 8, collection: 'shape' },
  { id: 'border-thin', name: 'border-thin', type: 'number', value: 1, collection: 'border' },
]

const findAlias = (aliases: readonly AliasEntry[], name: string): AliasEntry | undefined =>
  aliases.find((a) => a.name === name)

describe('buildAliasMap — empty inputs', () => {
  it('returns empty when CSS is empty', () => {
    const res = buildAliasMap({ componentName: 'X', css: '', systemTokens: TOKENS, tokenOverrides: {} })
    expect(res.aliases).toEqual([])
  })

  it('returns empty when no tokens supplied', () => {
    const res = buildAliasMap({ componentName: 'X', css: '.a { color: red; }', systemTokens: [], tokenOverrides: {} })
    expect(res.aliases).toEqual([])
  })
})

describe('buildAliasMap — selector naming + semantic suffix', () => {
  it('strips leading dot from selector', () => {
    const res = buildAliasMap({
      componentName: 'Radio',
      css: '.knob { background: #f4f4f4; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob-background')).toBeDefined()
  })

  it('builds Figma path CustomComponents/<name>/<Category>/<alias>', () => {
    const res = buildAliasMap({
      componentName: 'Radio Group',
      css: '.knob { background: #f4f4f4; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    const a = findAlias(res.aliases, 'knob-background')
    expect(a?.figmaPath).toBe('CustomComponents/Radio Group/Color/knob-background')
  })

  it('maps background-color and background to same suffix `background`', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { background-color: #f4f4f4; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob-background')).toBeDefined()
  })

  it('maps border-color variants to suffix `border`', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { border-top-color: #0a0a0a; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob-border')).toBeDefined()
  })

  it('lowercases and slug-cleans complex selectors', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.Knob__Dot { background: #f4f4f4; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob__dot-background')).toBeDefined()
  })
})

describe('buildAliasMap — accepted snap → DS primitive alias', () => {
  it('accepts color when within tolerance and stores primitiveTokenName', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { background: #f4f4f4; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    const a = findAlias(res.aliases, 'knob-background')
    expect(a?.primitiveTokenName).toBe('surface')
    expect(a?.literalValue).toBe('#f4f4f4')
    expect(a?.resolvedType).toBe('COLOR')
  })

  it('accepts numeric when within tolerance and stores primitiveTokenName', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { padding: 8px; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    const a = findAlias(res.aliases, 'knob-padding')
    expect(a?.primitiveTokenName).toBe('space-1')
    expect(a?.literalValue).toBe(8)
    expect(a?.resolvedType).toBe('FLOAT')
  })

  it('produces literal-only alias when value is out of tolerance', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { padding: 999px; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    const a = findAlias(res.aliases, 'knob-padding')
    expect(a?.primitiveTokenName).toBeNull()
    expect(a?.literalValue).toBe(999)
  })
})

describe('buildAliasMap — override propagation', () => {
  it('honours hex-level color override', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { background: #cccccc; }',
      systemTokens: TOKENS,
      tokenOverrides: { 'hex:#cccccc': 'surface' },
    })
    const a = findAlias(res.aliases, 'knob-background')
    expect(a?.primitiveTokenName).toBe('surface')
  })

  it('honours numeric value-level override (within same category)', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { width: 320px; height: 320px; }',
      systemTokens: TOKENS,
      tokenOverrides: { 'value:sizing:320': 'size-lg' },
    })
    // After merge: knob-size
    const a = findAlias(res.aliases, 'knob-size')
    expect(a?.primitiveTokenName).toBe('size-lg')
    expect(a?.literalValue).toBe(400)
  })

  it('honours per-usage color override above hex-level', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { background: #0a0a0a; border-color: #0a0a0a; }',
      systemTokens: TOKENS,
      tokenOverrides: {
        'hex:#0a0a0a': 'color-dark',
        'usage:.knob|background|0': 'surface',
      },
    })
    expect(findAlias(res.aliases, 'knob-background')?.primitiveTokenName).toBe('surface')
    expect(findAlias(res.aliases, 'knob-border')?.primitiveTokenName).toBe('color-dark')
  })
})

describe('buildAliasMap — width + height merge', () => {
  it('merges identical width + height into `<sel>-size`', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { width: 320px; height: 320px; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob-size')).toBeDefined()
    expect(findAlias(res.aliases, 'knob-width')).toBeUndefined()
    expect(findAlias(res.aliases, 'knob-height')).toBeUndefined()
    const a = findAlias(res.aliases, 'knob-size')
    expect(a?.bindings.length).toBe(2)
    expect(a?.bindings.map((b) => b.property).sort()).toEqual(['height', 'width'])
  })

  it('keeps width + height separate when values differ', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { width: 320px; height: 100px; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob-size')).toBeUndefined()
    expect(findAlias(res.aliases, 'knob-width')).toBeDefined()
    expect(findAlias(res.aliases, 'knob-height')).toBeDefined()
  })

  it('does not merge across different selectors even with same value', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { width: 320px; } .plate { height: 320px; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob-width')).toBeDefined()
    expect(findAlias(res.aliases, 'plate-height')).toBeDefined()
    expect(findAlias(res.aliases, 'knob-size')).toBeUndefined()
  })
})

describe('buildAliasMap — bindings carry (selector, property, matchIndex)', () => {
  it('collects every usage as a binding', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.a { background: #f4f4f4; } .b { background: #f4f4f4; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    // Different selectors → separate aliases (per the rule).
    expect(findAlias(res.aliases, 'a-background')?.bindings.length).toBe(1)
    expect(findAlias(res.aliases, 'b-background')?.bindings.length).toBe(1)
  })

  it('groups multiple properties on the same selector under their own suffixes', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: '.knob { background: #f4f4f4; color: #0a0a0a; border-color: #888888; }',
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob-background')?.primitiveTokenName).toBe('surface')
    expect(findAlias(res.aliases, 'knob-color')?.primitiveTokenName).toBe('color-dark')
    expect(findAlias(res.aliases, 'knob-border')?.primitiveTokenName).toBe('primary-300')
  })
})

describe('buildAliasMap — category mapping', () => {
  it('categorises Color / Size / Spacing / Shape / Border correctly', () => {
    const res = buildAliasMap({
      componentName: 'X',
      css: `.knob {
        background: #f4f4f4;
        width: 320px;
        height: 320px;
        padding: 8px;
        border-radius: 8px;
        border-width: 1px;
      }`,
      systemTokens: TOKENS,
      tokenOverrides: {},
    })
    expect(findAlias(res.aliases, 'knob-background')?.category).toBe('Color')
    expect(findAlias(res.aliases, 'knob-size')?.category).toBe('Size')
    expect(findAlias(res.aliases, 'knob-padding')?.category).toBe('Spacing')
    expect(findAlias(res.aliases, 'knob-radius')?.category).toBe('Shape')
    expect(findAlias(res.aliases, 'knob-border-width')?.category).toBe('Border')
  })
})
