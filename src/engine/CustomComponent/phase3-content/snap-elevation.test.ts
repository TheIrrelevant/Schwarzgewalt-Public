/**
 * @file snap-elevation unit tests
 * @module engine/custom-component/phase3-content/snap-elevation.test
 * @category test
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 -- signature grouping + bulk/per-usage key contract
 */

import { describe, it, expect } from 'vitest'
import { snapElevationInCss, formatElevationSignature } from './snap-elevation'

describe('snapElevationInCss', () => {
  it('returns empty for css without box-shadow', () => {
    const css = `.a { color: red; padding: 8px; }`
    expect(snapElevationInCss(css)).toEqual([])
  })

  it('returns empty for empty input', () => {
    expect(snapElevationInCss('')).toEqual([])
    expect(snapElevationInCss('   ')).toEqual([])
  })

  it('snaps a single-layer drop shadow', () => {
    const css = `.card { box-shadow: 0 4px 8px rgba(0,0,0,0.25); }`
    const snaps = snapElevationInCss(css)
    expect(snaps).toHaveLength(1)
    expect(snaps[0].signature.layers).toHaveLength(1)
    expect(snaps[0].signature.layers[0]).toMatchObject({
      type: 'drop',
      offsetX: 0,
      offsetY: 4,
      blur: 8,
      spread: 0,
    })
    expect(snaps[0].usages).toHaveLength(1)
    expect(snaps[0].usages[0].selector).toBe('.card')
  })

  it('groups identical shadows across selectors under one snap', () => {
    const css = `
      .card { box-shadow: 0 2px 4px #000000; }
      .panel { box-shadow: 0 2px 4px #000000; }
    `
    const snaps = snapElevationInCss(css)
    expect(snaps).toHaveLength(1)
    expect(snaps[0].usages).toHaveLength(2)
    expect(snaps[0].occurrences).toBe(2)
    expect(snaps[0].usages.map((u) => u.selector).sort()).toEqual(['.card', '.panel'])
  })

  it('separates shadows that differ in any layer attribute', () => {
    const css = `
      .card { box-shadow: 0 2px 4px #000000; }
      .panel { box-shadow: 0 4px 8px #000000; }
    `
    const snaps = snapElevationInCss(css)
    expect(snaps).toHaveLength(2)
  })

  it('keeps drop and inset variants as distinct signatures', () => {
    const css = `
      .a { box-shadow: 0 2px 4px #000000; }
      .b { box-shadow: inset 0 2px 4px #000000; }
    `
    const snaps = snapElevationInCss(css)
    expect(snaps).toHaveLength(2)
    expect(snaps.some((s) => s.signature.layers[0].type === 'drop')).toBe(true)
    expect(snaps.some((s) => s.signature.layers[0].type === 'inset')).toBe(true)
  })

  it('snaps multi-layer (comma-separated) shadows as a single signature', () => {
    const css = `.neumorph { box-shadow: 2px 2px 4px #000000, -2px -2px 4px #ffffff; }`
    const snaps = snapElevationInCss(css)
    expect(snaps).toHaveLength(1)
    expect(snaps[0].signature.layers).toHaveLength(2)
    expect(snaps[0].signature.layers[0].colorHex).toBe('#000000')
    expect(snaps[0].signature.layers[1].colorHex).toBe('#ffffff')
  })

  it('uses the last box-shadow declaration when the rule has duplicates', () => {
    const css = `.a { box-shadow: 0 0 0 #000000; box-shadow: 0 4px 8px #ff0000; }`
    const snaps = snapElevationInCss(css)
    expect(snaps).toHaveLength(1)
    expect(snaps[0].signature.layers[0].colorHex).toBe('#ff0000')
  })

  it('expands comma-separated selector lists into separate usages', () => {
    const css = `.a, .b { box-shadow: 0 2px 4px #000000; }`
    const snaps = snapElevationInCss(css)
    expect(snaps).toHaveLength(1)
    expect(snaps[0].usages).toHaveLength(2)
    expect(snaps[0].usages.map((u) => u.selector).sort()).toEqual(['.a', '.b'])
  })

  it('sorts snaps by occurrences (descending), then by signatureKey for ties', () => {
    const css = `
      .a { box-shadow: 0 1px 1px #000000; }
      .b { box-shadow: 0 1px 1px #000000; }
      .c { box-shadow: 0 2px 2px #000000; }
    `
    const snaps = snapElevationInCss(css)
    expect(snaps[0].occurrences).toBe(2)
    expect(snaps[1].occurrences).toBe(1)
  })

  it('produces usageKeys that are unique per (signature, selector) pair', () => {
    const css = `
      .a { box-shadow: 0 2px 4px #000000; }
      .b { box-shadow: 0 2px 4px #000000; }
    `
    const snaps = snapElevationInCss(css)
    const keys = snaps[0].usages.map((u) => u.usageKey)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('ignores rules with `box-shadow: none`', () => {
    const css = `.a { box-shadow: none; }`
    expect(snapElevationInCss(css)).toEqual([])
  })

  it('returns deterministic output across runs', () => {
    const css = `.a, .b { box-shadow: 0 2px 4px #000000; } .c { box-shadow: inset 0 0 4px #ffffff; }`
    expect(snapElevationInCss(css)).toEqual(snapElevationInCss(css))
  })
})

describe('formatElevationSignature', () => {
  it('formats a single drop layer', () => {
    const out = formatElevationSignature({
      layers: [{ type: 'drop', offsetX: 0, offsetY: 4, blur: 8, spread: 0, colorHex: '#000000' }],
    })
    expect(out).toBe('drop 0/4/8/0 · #000000')
  })

  it('joins multiple layers with " + "', () => {
    const out = formatElevationSignature({
      layers: [
        { type: 'drop', offsetX: 2, offsetY: 2, blur: 4, spread: 0, colorHex: '#000000' },
        { type: 'inset', offsetX: -2, offsetY: -2, blur: 4, spread: 0, colorHex: '#ffffff' },
      ],
    })
    expect(out).toBe('drop 2/2/4/0 · #000000 + inset -2/-2/4/0 · #ffffff')
  })
})
