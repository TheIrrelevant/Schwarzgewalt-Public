/**
 * @file multi-mode-alias unit tests — pool AliasEntry[] across states into a per-mode shape
 * @module engine/custom-component/phase3-content/multi-mode-alias.test
 * @category test
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.2.a — initial pooling tests
 */

import { describe, it, expect } from 'vitest'
import { buildMultiModeAliases } from './multi-mode-alias'
import type { AliasEntry } from './alias-builder'

function makeAlias(overrides: Partial<AliasEntry> = {}): AliasEntry {
  return {
    name: 'center-height',
    category: 'Size',
    figmaPath: 'CustomComponents/Knob/Size/center-height',
    resolvedType: 'FLOAT',
    primitiveTokenName: null,
    literalValue: 208,
    bindings: [],
    ...overrides,
  }
}

describe('buildMultiModeAliases', () => {
  it('produces a single multi-mode alias from one state', () => {
    const result = buildMultiModeAliases({
      aliasesByState: { Base: [makeAlias()] },
      modeOrder: ['Base'],
    })
    expect(result).toHaveLength(1)
    expect(result[0].figmaPath).toBe('CustomComponents/Knob/Size/center-height')
    expect(result[0].resolvedType).toBe('FLOAT')
    expect(result[0].modes.Base).toEqual({ primitiveTokenName: null, literalValue: 208 })
  })

  it('pools the same figmaPath across multiple states', () => {
    const baseAlias = makeAlias({ literalValue: 208 })
    const hoverAlias = makeAlias({ literalValue: 220 })
    const result = buildMultiModeAliases({
      aliasesByState: { Base: [baseAlias], Hover: [hoverAlias] },
      modeOrder: ['Base', 'Hover'],
    })
    expect(result).toHaveLength(1)
    expect(result[0].modes.Base.literalValue).toBe(208)
    expect(result[0].modes.Hover.literalValue).toBe(220)
  })

  it('preserves primitiveTokenName per mode (one state token-bound, the other raw)', () => {
    const baseAlias = makeAlias({ primitiveTokenName: 'size-10', literalValue: 208 })
    const hoverAlias = makeAlias({ primitiveTokenName: null, literalValue: 220 })
    const result = buildMultiModeAliases({
      aliasesByState: { Base: [baseAlias], Hover: [hoverAlias] },
      modeOrder: ['Base', 'Hover'],
    })
    expect(result[0].modes.Base.primitiveTokenName).toBe('size-10')
    expect(result[0].modes.Hover.primitiveTokenName).toBeNull()
  })

  it('fills a missing state with the first defined mode value (fallback)', () => {
    const baseAlias = makeAlias({ literalValue: 208 })
    // Hover state has no center-height entry
    const result = buildMultiModeAliases({
      aliasesByState: { Base: [baseAlias], Hover: [] },
      modeOrder: ['Base', 'Hover'],
    })
    expect(result[0].modes.Base.literalValue).toBe(208)
    expect(result[0].modes.Hover.literalValue).toBe(208) // fallback
  })

  it('emits separate entries for different figmaPaths', () => {
    const heightAlias = makeAlias({ figmaPath: 'CustomComponents/Knob/Size/center-height' })
    const fillAlias = makeAlias({
      figmaPath: 'CustomComponents/Knob/Color/center-background',
      name: 'center-background',
      category: 'Color',
      resolvedType: 'COLOR',
      literalValue: '#000000',
    })
    const result = buildMultiModeAliases({
      aliasesByState: { Base: [heightAlias, fillAlias] },
      modeOrder: ['Base'],
    })
    expect(result).toHaveLength(2)
    const paths = result.map((m) => m.figmaPath).sort()
    expect(paths).toEqual([
      'CustomComponents/Knob/Color/center-background',
      'CustomComponents/Knob/Size/center-height',
    ])
  })

  it('orders modes per modeOrder for determinism', () => {
    const a = makeAlias({ literalValue: 1 })
    const b = makeAlias({ literalValue: 2 })
    const c = makeAlias({ literalValue: 3 })
    const result = buildMultiModeAliases({
      aliasesByState: { A: [a], B: [b], C: [c] },
      modeOrder: ['B', 'A', 'C'],
    })
    const keys = Object.keys(result[0].modes)
    expect(keys).toEqual(['B', 'A', 'C'])
  })

  it('returns empty when no aliases present in any state', () => {
    const result = buildMultiModeAliases({
      aliasesByState: { Base: [], Hover: [] },
      modeOrder: ['Base', 'Hover'],
    })
    expect(result).toEqual([])
  })

  it('orders output by figmaPath for byte-identical results across runs', () => {
    const a = makeAlias({ figmaPath: 'CustomComponents/X/Color/b' })
    const b = makeAlias({ figmaPath: 'CustomComponents/X/Color/a' })
    const result = buildMultiModeAliases({
      aliasesByState: { Base: [a, b] },
      modeOrder: ['Base'],
    })
    expect(result.map((m) => m.figmaPath)).toEqual([
      'CustomComponents/X/Color/a',
      'CustomComponents/X/Color/b',
    ])
  })
})
