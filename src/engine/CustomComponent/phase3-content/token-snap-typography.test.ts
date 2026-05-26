/**
 * @file Tests for token-snap-typography.ts — family/size/weight extraction, overrides, rewrite
 * @module engine/custom-component/phase3-content/token-snap-typography.test
 * @category test
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial Phase 2.2 coverage
 */

import { describe, it, expect } from 'vitest'
import { snapTypographyInCss } from './token-snap-typography'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'

const TOKENS: readonly SystemTokenManifestEntry[] = [
  { id: 'font-heading', name: 'font-heading', type: 'string', value: 'Warbler Deck', collection: 'typography' },
  { id: 'font-body', name: 'font-body', type: 'string', value: 'Avenir', collection: 'typography' },
  { id: 'font-mono', name: 'font-mono', type: 'string', value: 'JetBrains Mono', collection: 'typography' },
  { id: 'font-size-sm', name: 'font-size-sm', type: 'number', value: 14, collection: 'typography' },
  { id: 'font-size-md', name: 'font-size-md', type: 'number', value: 16, collection: 'typography' },
  { id: 'font-size-lg', name: 'font-size-lg', type: 'number', value: 18, collection: 'typography' },
  { id: 'font-weight-regular', name: 'font-weight-regular', type: 'number', value: 400, collection: 'typography' },
  { id: 'font-weight-bold', name: 'font-weight-bold', type: 'number', value: 800, collection: 'typography' },
]

describe('snapTypographyInCss — family', () => {
  it('matches exact family name case-insensitively', () => {
    const res = snapTypographyInCss('.x { font-family: avenir, sans-serif; }', TOKENS)
    const fam = res.snaps.find((s) => s.kind === 'family')!
    expect(fam.valueLevelTokenName).toBe('font-body')
    expect(fam.valueLevelAccepted).toBe(true)
  })

  it('strips quotes and picks the first family', () => {
    const res = snapTypographyInCss('.x { font-family: "Warbler Deck", serif; }', TOKENS)
    expect(res.snaps[0].valueLevelTokenName).toBe('font-heading')
    expect(res.adaptedCss).toContain('"Warbler Deck"')
  })

  it('returns no token when family not in manifest', () => {
    const res = snapTypographyInCss('.x { font-family: Comic Sans MS; }', TOKENS)
    expect(res.snaps[0].valueLevelTokenName).toBeNull()
    expect(res.snaps[0].valueLevelAccepted).toBe(false)
  })
})

describe('snapTypographyInCss — size', () => {
  it('snaps font-size px to nearest token within tolerance', () => {
    const res = snapTypographyInCss('.x { font-size: 17px; }', TOKENS)
    expect(res.snaps[0].valueLevelTokenName).toBe('font-size-md')
    expect(res.snaps[0].valueLevelAccepted).toBe(true)
    expect(res.adaptedCss).toContain('16px')
  })

  it('converts rem to px before snapping', () => {
    const res = snapTypographyInCss('.x { font-size: 1rem; }', TOKENS)
    expect(res.snaps[0].valueLevelTokenName).toBe('font-size-md')
  })

  it('rejects font-size outside tolerance', () => {
    const res = snapTypographyInCss('.x { font-size: 50px; }', TOKENS, { toleranceSizePx: 2 })
    expect(res.snaps[0].valueLevelAccepted).toBe(false)
    expect(res.adaptedCss).toContain('50px')
  })
})

describe('snapTypographyInCss — weight', () => {
  it('snaps numeric weight to nearest token', () => {
    const res = snapTypographyInCss('.x { font-weight: 420; }', TOKENS)
    expect(res.snaps[0].valueLevelTokenName).toBe('font-weight-regular')
    expect(res.adaptedCss).toContain('400')
  })

  it('translates named weights (bold -> 700) before snapping', () => {
    const res = snapTypographyInCss('.x { font-weight: bold; }', TOKENS)
    // 700 -> closest is 800 (bold), distance 100 > 50 tol -> not accepted
    expect(res.snaps[0].valueLevelAccepted).toBe(false)
    // But algorithm pick is still surfaced for the UI
    expect(res.snaps[0].algorithmTokenName).toBe('font-weight-bold')
  })

  it('respects custom weight tolerance', () => {
    const res = snapTypographyInCss('.x { font-weight: bold; }', TOKENS, { toleranceWeight: 200 })
    expect(res.snaps[0].valueLevelAccepted).toBe(true)
  })
})

describe('snapTypographyInCss — overrides', () => {
  it('per-property skip keeps raw value', () => {
    const res = snapTypographyInCss('.x { font-size: 16px; }', TOKENS, {
      overrides: { 'tprop:size:16': 'skip' },
    })
    expect(res.snaps[0].valueLevelManual).toBe(true)
    expect(res.adaptedCss).toContain('16px')
  })

  it('per-property force token applies to all usages', () => {
    const css = '.a { font-size: 16px; } .b { font-size: 16px; }'
    const res = snapTypographyInCss(css, TOKENS, {
      overrides: { 'tprop:size:16': 'font-size-lg' },
    })
    expect(res.adaptedCss).toContain('.a { font-size: 18px')
    expect(res.adaptedCss).toContain('.b { font-size: 18px')
  })

  it('usage-level override takes precedence over property-level', () => {
    const css = '.a { font-size: 16px; } .b { font-size: 16px; }'
    const res = snapTypographyInCss(css, TOKENS, {
      overrides: {
        'tprop:size:16': 'font-size-lg',
        'usage:.a|font-size|0': 'skip',
      },
    })
    expect(res.adaptedCss).toContain('.a { font-size: 16px')   // skipped
    expect(res.adaptedCss).toContain('.b { font-size: 18px')   // value-level applied
  })
})
