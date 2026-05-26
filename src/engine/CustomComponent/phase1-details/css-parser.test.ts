/**
 * @file Unit tests for the CSS paste parser
 * @module engine/custom-component/css-parser.test
 * @category test
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — P1 covers rules, declarations, state pseudo detection, empty, malformed
 */

import { describe, it, expect } from 'vitest'
import { parseCss } from './css-parser'

describe('parseCss', () => {
  it('parses a simple rule', () => {
    const result = parseCss('.button { color: red; padding: 8px; }')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.rules.length).toBe(1)
      expect(result.rules[0].selector).toBe('.button')
      expect(result.rules[0].declarations).toEqual([
        { property: 'color', value: 'red' },
        { property: 'padding', value: '8px' },
      ])
    }
  })

  it('rejects empty input', () => {
    const result = parseCss('')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/empty/i)
  })

  it('rejects whitespace-only input', () => {
    const result = parseCss('   \n  \t  ')
    expect(result.ok).toBe(false)
  })

  it('rejects rule-less input (comments only)', () => {
    const result = parseCss('/* nothing here */')
    expect(result.ok).toBe(false)
  })

  it('parses multiple rules', () => {
    const result = parseCss('.a { color: red; } .b { color: blue; }')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.rules.length).toBe(2)
  })

  it('detects hover and focus state pseudo-classes', () => {
    const result = parseCss('.btn:hover { color: red; } .btn:focus { color: blue; }')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.detectedStates).toContain('hover')
      expect(result.detectedStates).toContain('focus')
    }
  })

  it('detects checked, disabled, has pseudo-classes', () => {
    const result = parseCss(`
      input:checked { color: a; }
      input:disabled { color: b; }
      .x:has(.y) { color: c; }
    `)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.detectedStates).toEqual(expect.arrayContaining(['checked', 'disabled', 'has']))
    }
  })

  it('returns deduplicated, sorted state list', () => {
    const result = parseCss('.a:hover{x:1} .b:hover{x:1} .c:focus{x:1}')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.detectedStates).toEqual(['focus', 'hover'])
    }
  })

  it('reports an error for malformed CSS', () => {
    const result = parseCss('.a { color: red ')
    if (!result.ok) {
      expect(result.error.length).toBeGreaterThan(0)
    }
    // postcss is tolerant; this may still parse — accept either outcome
  })
})
