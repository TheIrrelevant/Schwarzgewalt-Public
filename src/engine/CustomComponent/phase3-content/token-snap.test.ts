/**
 * @file Tests for token-snap.ts — per-usage extraction, hex/usage override resolution, AST rewrite
 * @module engine/custom-component/phase3-content/token-snap.test
 * @category test
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change rewrite for per-usage token-snap shape (selector + property + matchIndex context)
 */

import { describe, it, expect } from 'vitest'
import { snapColorsInCss } from './token-snap'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'

const TOKENS: readonly SystemTokenManifestEntry[] = [
  { id: 'color/neutral/0', name: 'color/neutral/0', type: 'color', value: '#ffffff', collection: 'color' },
  { id: 'color/neutral/100', name: 'color/neutral/100', type: 'color', value: '#eeeeee', collection: 'color' },
  { id: 'color/neutral/200', name: 'color/neutral/200', type: 'color', value: '#cccccc', collection: 'color' },
  { id: 'color/neutral/800', name: 'color/neutral/800', type: 'color', value: '#222222', collection: 'color' },
  { id: 'color/brand/primary', name: 'color/brand/primary', type: 'color', value: '#5a3aff', collection: 'color' },
  { id: 'spacing/4', name: 'spacing/4', type: 'number', value: 4, collection: 'spacing' },
]

describe('snapColorsInCss — extraction', () => {
  it('returns empty snaps when CSS has no colors', () => {
    const res = snapColorsInCss('.foo { padding: 4px; }', TOKENS)
    expect(res.snaps).toEqual([])
    expect(res.adaptedCss).toBe('.foo { padding: 4px; }')
  })

  it('extracts one usage per declaration occurrence', () => {
    const css = '.a { background: #ffffff; border: 1px solid #ffffff; color: #222; }'
    const res = snapColorsInCss(css, TOKENS)
    const white = res.snaps.find((s) => s.rawHex === '#ffffff')!
    expect(white.occurrences).toBe(2)
    expect(white.usages[0].property).toBe('background')
    expect(white.usages[1].property).toBe('border')
  })

  it('separates multiple matches inside one declaration (multi-value border-color)', () => {
    const css = '.x { border-color: #fff #ccc; }'
    const res = snapColorsInCss(css, TOKENS)
    const white = res.snaps.find((s) => s.rawHex === '#ffffff')!
    expect(white.occurrences).toBe(1)
    expect(white.usages[0].matchIndex).toBe(0)
  })

  it('excludes shadow-bearing declarations (box-shadow, text-shadow, filter)', () => {
    const css = '.x { box-shadow: 0 1px 0 #fff; text-shadow: 0 0 4px #222; color: #222; }'
    const res = snapColorsInCss(css, TOKENS)
    // only the `color: #222` declaration is captured; shadow colours are routed to Elevation
    expect(res.snaps).toHaveLength(1)
    expect(res.snaps[0].rawHex).toBe('#222222')
    expect(res.snaps[0].occurrences).toBe(1)
  })

  it('handles named colors and rgb()', () => {
    const res = snapColorsInCss('.x { color: white; background: rgb(238, 238, 238); }', TOKENS)
    expect(res.snaps.map((s) => s.hexLevelTokenName).sort()).toEqual([
      'color/neutral/0',
      'color/neutral/100',
    ])
  })

  it('ignores non-color tokens', () => {
    const css = '.x { color: #222; }'
    const res = snapColorsInCss(css, TOKENS)
    for (const snap of res.snaps) {
      expect(snap.hexLevelTokenName).not.toBe('spacing/4')
    }
  })
})

describe('snapColorsInCss — algorithmic snap', () => {
  it('snaps a near-white background to color/neutral/0 within tolerance', () => {
    const res = snapColorsInCss('.card { background: #fdfdfd; }', TOKENS)
    expect(res.snaps[0].hexLevelTokenName).toBe('color/neutral/0')
    expect(res.snaps[0].hexLevelAccepted).toBe(true)
    expect(res.adaptedCss).toContain('#ffffff')
  })

  it('rejects snaps outside tolerance and keeps the original color', () => {
    const res = snapColorsInCss('.warn { color: #ff8800; }', TOKENS, { tolerance: 5 })
    expect(res.snaps[0].hexLevelAccepted).toBe(false)
    expect(res.adaptedCss).toContain('#ff8800')
  })

  it('sorts by occurrence count desc', () => {
    const css = '.a{color:#fff}.b{color:#fff}.c{color:#222}'
    const res = snapColorsInCss(css, TOKENS)
    expect(res.snaps[0].rawHex).toBe('#ffffff')
    expect(res.snaps[0].occurrences).toBe(2)
    expect(res.snaps[1].rawHex).toBe('#222222')
  })
})

describe('snapColorsInCss — hex-level overrides', () => {
  it('honors hex:skip — keeps raw color untouched in adaptedCss', () => {
    const css = '.x { color: #fdfdfd; }'
    const res = snapColorsInCss(css, TOKENS, { overrides: { 'hex:#fdfdfd': 'skip' } })
    expect(res.snaps[0].hexLevelManual).toBe(true)
    expect(res.snaps[0].hexLevelAccepted).toBe(false)
    expect(res.adaptedCss).toBe(css)
  })

  it('honors hex:<token> — forces token even when far from raw', () => {
    const res = snapColorsInCss('.x { color: #fdfdfd; }', TOKENS, {
      overrides: { 'hex:#fdfdfd': 'color/brand/primary' },
    })
    expect(res.snaps[0].hexLevelTokenName).toBe('color/brand/primary')
    expect(res.snaps[0].hexLevelAccepted).toBe(true)
    expect(res.adaptedCss).toContain('#5a3aff')
    expect(res.snaps[0].algorithmTokenName).toBe('color/neutral/0')
  })

  it('falls back to algorithm when override references unknown token', () => {
    const res = snapColorsInCss('.x { color: #fdfdfd; }', TOKENS, {
      overrides: { 'hex:#fdfdfd': 'color/does-not-exist' },
    })
    expect(res.snaps[0].hexLevelManual).toBe(false)
    expect(res.snaps[0].hexLevelTokenName).toBe('color/neutral/0')
  })

  it('accepts bare hex key (no prefix) for backward compatibility', () => {
    const res = snapColorsInCss('.x { color: #fdfdfd; }', TOKENS, {
      overrides: { '#fdfdfd': 'skip' },
    })
    expect(res.snaps[0].hexLevelManual).toBe(true)
    expect(res.snaps[0].hexLevelAccepted).toBe(false)
  })
})

describe('snapColorsInCss — per-usage overrides', () => {
  const CSS = '.a { background: #ffffff; border: 1px solid #ffffff; outline: 2px solid #ffffff; }'

  it('allows different tokens for different usages of the same hex', () => {
    const res = snapColorsInCss(CSS, TOKENS, {
      overrides: {
        'usage:.a|border|0': 'color/brand/primary',
        'usage:.a|outline|0': 'color/neutral/800',
      },
    })
    const white = res.snaps[0]
    const byProp = Object.fromEntries(white.usages.map((u) => [u.property, u]))
    expect(byProp.background.tokenName).toBe('color/neutral/0') // algorithm
    expect(byProp.background.manualPerUsage).toBe(false)
    expect(byProp.border.tokenName).toBe('color/brand/primary')
    expect(byProp.border.manualPerUsage).toBe(true)
    expect(byProp.outline.tokenName).toBe('color/neutral/800')
    expect(byProp.outline.manualPerUsage).toBe(true)

    expect(res.adaptedCss).toContain('background: #ffffff')           // neutral/0 == #ffffff
    expect(res.adaptedCss).toContain('1px solid #5a3aff')               // border → primary
    expect(res.adaptedCss).toContain('2px solid #222222')               // outline → 800
  })

  it('usage-level override takes precedence over hex-level', () => {
    const res = snapColorsInCss(CSS, TOKENS, {
      overrides: {
        'hex:#ffffff': 'color/brand/primary',
        'usage:.a|border|0': 'skip',
      },
    })
    const byProp = Object.fromEntries(res.snaps[0].usages.map((u) => [u.property, u]))
    // background and outline inherit hex-level → primary
    expect(byProp.background.tokenName).toBe('color/brand/primary')
    expect(byProp.background.manualPerHex).toBe(true)
    expect(byProp.outline.tokenName).toBe('color/brand/primary')
    // border specifically skipped
    expect(byProp.border.accepted).toBe(false)
    expect(byProp.border.manualPerUsage).toBe(true)
    expect(byProp.border.manualPerHex).toBe(false) // usage takes over
    expect(res.adaptedCss).toContain('1px solid #ffffff')
    expect(res.adaptedCss).toContain('background: #5a3aff')
  })
})
