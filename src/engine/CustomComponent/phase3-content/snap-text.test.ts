/**
 * @file Tests for snap-text.ts
 * @module engine/custom-component/phase3-content/snap-text.test
 * @category test
 * @last-updated 2026-05-17T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1
 * @depends snap-text.ts
 */

import { describe, expect, it } from 'vitest'
import { snapTextInCss } from './snap-text'

describe('snapTextInCss', () => {
  it('returns empty for empty input', () => {
    expect(snapTextInCss('')).toEqual([])
    expect(snapTextInCss('   ')).toEqual([])
  })

  it('skips rules without text-related declarations', () => {
    const css = `
      .a { color: red; }
      .b { background: blue; padding: 8px; }
    `
    expect(snapTextInCss(css)).toEqual([])
  })

  it('groups rules by identical font signature', () => {
    const css = `
      .a { font-family: Inter; font-size: 14px; font-weight: 400; }
      .b { font-family: Inter; font-size: 14px; font-weight: 400; }
      .c { font-family: Inter; font-size: 16px; font-weight: 400; }
    `
    const snaps = snapTextInCss(css)
    expect(snaps).toHaveLength(2)
    const group14 = snaps.find((s) => s.signature.fontSize === '14px')
    const group16 = snaps.find((s) => s.signature.fontSize === '16px')
    expect(group14?.usages.map((u) => u.selector).sort()).toEqual(['.a', '.b'])
    expect(group16?.usages.map((u) => u.selector)).toEqual(['.c'])
  })

  it('sorts by occurrences descending', () => {
    const css = `
      .a { font-size: 12px; }
      .b { font-size: 12px; }
      .c { font-size: 12px; }
      .d { font-size: 16px; }
    `
    const snaps = snapTextInCss(css)
    expect(snaps[0].signature.fontSize).toBe('12px')
    expect(snaps[0].occurrences).toBe(3)
    expect(snaps[1].signature.fontSize).toBe('16px')
    expect(snaps[1].occurrences).toBe(1)
  })

  it('splits selector lists into separate usages', () => {
    const css = `
      h1, h2, h3 { font-family: Inter; font-weight: 700; }
    `
    const snaps = snapTextInCss(css)
    expect(snaps).toHaveLength(1)
    expect(snaps[0].usages.map((u) => u.selector)).toEqual(['h1', 'h2', 'h3'])
    expect(snaps[0].occurrences).toBe(3)
  })

  it('treats partial signatures as distinct from full ones', () => {
    const css = `
      .full { font-family: Inter; font-size: 14px; font-weight: 400; }
      .partial { font-size: 14px; }
    `
    const snaps = snapTextInCss(css)
    expect(snaps).toHaveLength(2)
    const partial = snaps.find((s) => s.signature.fontFamily === null)
    expect(partial?.signature.fontSize).toBe('14px')
    expect(partial?.signature.fontFamily).toBeNull()
  })

  it('emits stable usageKey scoping signature + selector', () => {
    const css = `.a, .b { font-size: 14px; }`
    const snaps = snapTextInCss(css)
    const keys = snaps[0].usages.map((u) => u.usageKey)
    expect(new Set(keys).size).toBe(keys.length) // unique
    expect(keys[0]).toContain('@.a')
    expect(keys[1]).toContain('@.b')
  })

  it('returns empty array on unparseable CSS', () => {
    expect(snapTextInCss('this is not css {{{ } ')).toEqual([])
  })
})
