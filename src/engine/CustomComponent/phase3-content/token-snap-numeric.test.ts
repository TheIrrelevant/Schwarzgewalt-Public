/**
 * @file Tests for token-snap-numeric.ts — px/rem extraction, category routing, override priority,
 *       AST rewrite for spacing/sizing/shape/border.
 * @module engine/custom-component/phase3-content/token-snap-numeric.test
 * @category test
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial Phase 2.2 coverage
 */

import { describe, it, expect } from 'vitest'
import { snapNumericInCss } from './token-snap-numeric'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'

const TOKENS: readonly SystemTokenManifestEntry[] = [
  { id: 'space-1', name: 'space-1', type: 'number', value: 8, collection: 'spacing' },
  { id: 'space-2', name: 'space-2', type: 'number', value: 16, collection: 'spacing' },
  { id: 'space-3', name: 'space-3', type: 'number', value: 24, collection: 'spacing' },
  { id: 'size-md', name: 'size-md', type: 'number', value: 40, collection: 'sizing' },
  { id: 'size-lg', name: 'size-lg', type: 'number', value: 48, collection: 'sizing' },
  { id: 'corner-sm', name: 'corner-sm', type: 'number', value: 4, collection: 'shape' },
  { id: 'corner-md', name: 'corner-md', type: 'number', value: 8, collection: 'shape' },
  { id: 'corner-full', name: 'corner-full', type: 'number', value: 999, collection: 'shape' },
  { id: 'border-thin', name: 'border-thin', type: 'number', value: 1, collection: 'border' },
  { id: 'border-thick', name: 'border-thick', type: 'number', value: 2, collection: 'border' },
]

describe('snapNumericInCss — extraction', () => {
  it('extracts spacing values from padding and margin', () => {
    const css = '.x { padding: 16px; margin: 8px 16px; }'
    const res = snapNumericInCss(css, TOKENS)
    expect(res.snaps.map((s) => s.px).sort((a, b) => a - b)).toEqual([8, 16])
  })

  it('handles rem -> px conversion', () => {
    const res = snapNumericInCss('.x { padding: 1rem; }', TOKENS)
    expect(res.snaps[0].px).toBe(16)
    expect(res.snaps[0].valueLevelTokenName).toBe('space-2')
  })

  it('skips properties not in the category map', () => {
    const css = '.x { color: red; opacity: 0.5; font-size: 14px; padding: 16px; }'
    const res = snapNumericInCss(css, TOKENS)
    expect(res.snaps).toHaveLength(1)
    expect(res.snaps[0].category).toBe('spacing')
  })

  it('routes border-radius to shape category', () => {
    const res = snapNumericInCss('.x { border-radius: 8px; }', TOKENS)
    expect(res.snaps[0].category).toBe('shape')
    expect(res.snaps[0].valueLevelTokenName).toBe('corner-md')
  })

  it('routes border-width to border category', () => {
    const res = snapNumericInCss('.x { border-width: 1px; }', TOKENS)
    expect(res.snaps[0].category).toBe('border')
    expect(res.snaps[0].valueLevelTokenName).toBe('border-thin')
  })

  it('counts multiple shorthand occurrences as separate usages', () => {
    const css = '.x { padding: 16px 8px 16px 24px; }'
    const res = snapNumericInCss(css, TOKENS)
    expect(res.snaps).toHaveLength(3)
    const byPx = Object.fromEntries(res.snaps.map((s) => [s.px, s.occurrences]))
    expect(byPx[16]).toBe(2)
    expect(byPx[8]).toBe(1)
    expect(byPx[24]).toBe(1)
  })
})

describe('snapNumericInCss — tolerance + accepted flag', () => {
  it('rejects snaps outside per-category tolerance', () => {
    const res = snapNumericInCss('.x { padding: 100px; }', TOKENS)
    // closest spacing is 24 -> distance 76 > 4 tolerance
    expect(res.snaps[0].valueLevelAccepted).toBe(false)
    expect(res.adaptedCss).toContain('100px')
  })

  it('honors custom tolerance override', () => {
    const res = snapNumericInCss('.x { padding: 12px; }', TOKENS, { tolerancePx: { spacing: 5 } })
    // closest is 8 (d=4) or 16 (d=4) — accepted
    expect(res.snaps[0].valueLevelAccepted).toBe(true)
  })
})

describe('snapNumericInCss — overrides', () => {
  it('value-level skip keeps raw value in adaptedCss', () => {
    const res = snapNumericInCss('.x { padding: 16px; }', TOKENS, {
      overrides: { 'value:spacing:16': 'skip' },
    })
    expect(res.snaps[0].valueLevelManual).toBe(true)
    expect(res.snaps[0].valueLevelAccepted).toBe(false)
    expect(res.adaptedCss).toContain('16px')
  })

  it('value-level token forces that token', () => {
    const res = snapNumericInCss('.x { padding: 16px; }', TOKENS, {
      overrides: { 'value:spacing:16': 'space-3' },
    })
    expect(res.snaps[0].valueLevelTokenName).toBe('space-3')
    expect(res.adaptedCss).toContain('24px')
  })

  it('usage-level override takes precedence', () => {
    const css = '.a { padding: 16px; } .b { padding: 16px; }'
    const res = snapNumericInCss(css, TOKENS, {
      overrides: {
        'value:spacing:16': 'space-3',
        'usage:.a|padding|0': 'skip',
      },
    })
    expect(res.adaptedCss).toContain('.a { padding: 16px')   // skipped, raw kept
    expect(res.adaptedCss).toContain('.b { padding: 24px')   // value-level applied
  })

  it('rejects usage override referencing wrong-category token', () => {
    const res = snapNumericInCss('.x { padding: 16px; }', TOKENS, {
      overrides: { 'usage:.x|padding|0': 'corner-md' }, // shape token on spacing prop
    })
    // Falls back to algorithm pick (space-2 / 16)
    expect(res.snaps[0].usages[0].manualPerUsage).toBe(false)
    expect(res.snaps[0].usages[0].tokenName).toBe('space-2')
  })
})

describe('snapNumericInCss — AST rewrite', () => {
  it('replaces accepted snap with token value in adaptedCss', () => {
    const css = '.x { padding: 15px; border-radius: 9px; }'
    const res = snapNumericInCss(css, TOKENS)
    expect(res.adaptedCss).toContain('16px')   // 15 -> space-2 (16)
    expect(res.adaptedCss).toContain('8px')    // 9 -> corner-md (8)
  })

  it('leaves non-numeric tokens untouched', () => {
    const css = '.x { padding: 16px; color: #fff; }'
    const res = snapNumericInCss(css, TOKENS)
    expect(res.adaptedCss).toContain('#fff')
  })
})
