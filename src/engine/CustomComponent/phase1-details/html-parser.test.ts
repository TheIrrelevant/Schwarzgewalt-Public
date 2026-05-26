/**
 * @file Unit tests for the HTML paste parser
 * @module engine/custom-component/html-parser.test
 * @category test
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — P1 covers happy path, empty, whitespace-only, comments-only, malformed
 */

import { describe, it, expect } from 'vitest'
import { parseHtml } from './html-parser'

describe('parseHtml', () => {
  it('parses a simple element', () => {
    const result = parseHtml('<div class="x">hello</div>')
    expect(result.ok).toBe(true)
  })

  it('rejects empty input', () => {
    const result = parseHtml('')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/empty/i)
  })

  it('rejects whitespace-only input', () => {
    const result = parseHtml('   \n  \t  ')
    expect(result.ok).toBe(false)
  })

  it('rejects comments-only input', () => {
    const result = parseHtml('<!-- nothing here -->')
    expect(result.ok).toBe(false)
  })

  it('rejects text-only input', () => {
    const result = parseHtml('just text')
    expect(result.ok).toBe(false)
  })

  it('parses nested elements', () => {
    const result = parseHtml('<section><h1>Title</h1><p>Body</p></section>')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.root.childNodes.length).toBeGreaterThan(0)
    }
  })

  it('preserves the trimmed raw markup', () => {
    const result = parseHtml('  <span>x</span>  ')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.parsed.raw).toBe('<span>x</span>')
  })
})
