/**
 * @file Tests for extract-figma-objects. Cover base-only, state detection, override CSS
 *       generation, multi-state, descendant selectors, comma-separated lists, parameter pseudo
 *       passthrough, and empty / unparseable input.
 * @module engine/custom-component/phase2-builder/extract-figma-objects.test
 * @category test
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial -- Phase 3 step B v1
 */

import { describe, it, expect } from 'vitest'
import { extractFigmaObjects } from './extract-figma-objects'

describe('extractFigmaObjects', () => {
  it('returns Base only when CSS is empty', () => {
    const objects = extractFigmaObjects('')
    expect(objects).toEqual([
      { stateKey: null, friendlyLabel: 'Base', overrideCss: null },
    ])
  })

  it('returns Base only when CSS has no state pseudo-classes', () => {
    const css = '.btn { background: white; color: black; }'
    const objects = extractFigmaObjects(css)
    expect(objects).toHaveLength(1)
    expect(objects[0]).toEqual({ stateKey: null, friendlyLabel: 'Base', overrideCss: null })
  })

  it('returns Base only when CSS is unparseable', () => {
    const objects = extractFigmaObjects('this is { not } css }}}')
    expect(objects.length).toBeGreaterThanOrEqual(1)
    expect(objects[0].stateKey).toBeNull()
  })

  it('detects :hover and emits override CSS with the pseudo stripped + !important', () => {
    const css = `
      .btn { background: white; color: black; }
      .btn:hover { background: blue; color: white; }
    `
    const objects = extractFigmaObjects(css)
    expect(objects).toHaveLength(2)
    expect(objects[0].stateKey).toBeNull()
    expect(objects[1].stateKey).toBe('hover')
    expect(objects[1].friendlyLabel).toBe('Hover')
    const override = objects[1].overrideCss
    expect(override).not.toBeNull()
    expect(override).toContain('.btn {')
    expect(override).toContain('background: blue !important;')
    expect(override).toContain('color: white !important;')
    expect(override).not.toContain(':hover')
  })

  it('detects multiple states and emits one FigmaObject per state, sorted alphabetically', () => {
    const css = `
      .btn { background: white; }
      .btn:hover { background: blue; }
      .btn:focus { outline: 2px solid red; }
      .btn:active { background: navy; }
    `
    const objects = extractFigmaObjects(css)
    expect(objects.map((o) => o.stateKey)).toEqual([null, 'active', 'focus', 'hover'])
    expect(objects.map((o) => o.friendlyLabel)).toEqual(['Base', 'Active', 'Focus', 'Hover'])
  })

  it('handles descendant selectors with state on the ancestor', () => {
    const css = `
      .btn .icon { color: gray; }
      .btn:hover .icon { color: white; }
    `
    const objects = extractFigmaObjects(css)
    expect(objects).toHaveLength(2)
    const hover = objects[1]
    expect(hover.stateKey).toBe('hover')
    expect(hover.overrideCss).toContain('.btn .icon')
    expect(hover.overrideCss).toContain('color: white !important;')
  })

  it('splits comma-separated selector lists and only emits the matching compound', () => {
    const css = `
      .btn, .link:hover { color: blue; }
    `
    const objects = extractFigmaObjects(css)
    expect(objects).toHaveLength(2)
    const hover = objects[1]
    expect(hover.stateKey).toBe('hover')
    // Only .link survives -- .btn (no state) is excluded from the hover override.
    expect(hover.overrideCss).toContain('.link')
    // Match boundary: the override's selector line begins with `.link` and not with `.btn`.
    const firstLine = hover.overrideCss!.split('\n')[0]
    expect(firstLine.startsWith('.link')).toBe(true)
  })

  it('leaves parameterised pseudo-classes (:not, :nth-child) untouched', () => {
    const css = `
      .btn:not(:disabled) { background: white; }
      .btn:hover:not(:disabled) { background: blue; }
    `
    const objects = extractFigmaObjects(css)
    expect(objects).toHaveLength(2)
    const hover = objects[1]
    expect(hover.overrideCss).toContain(':not(:disabled)')
    expect(hover.overrideCss).not.toContain(':hover')
  })

  it('skips compound selectors that reference multiple state pseudo-classes', () => {
    const css = `
      .btn:hover { background: blue; }
      .btn:hover:active { background: navy; }
    `
    const objects = extractFigmaObjects(css)
    // Both 'hover' and 'active' are detected from the multi-state selector, but the multi-state
    // compound is excluded from each per-state override.
    const hover = objects.find((o) => o.stateKey === 'hover')
    expect(hover).toBeDefined()
    expect(hover!.overrideCss).toContain('background: blue !important;')
    expect(hover!.overrideCss).not.toContain('background: navy')
  })

  it('preserves existing !important in declarations without doubling', () => {
    const css = `
      .btn:hover { background: blue !important; color: white; }
    `
    const objects = extractFigmaObjects(css)
    const hover = objects[1]
    expect(hover.overrideCss).toContain('background: blue !important;')
    expect(hover.overrideCss).not.toContain('!important !important')
    expect(hover.overrideCss).toContain('color: white !important;')
  })

  it('uses friendly labels with hyphenated state names capitalized per segment', () => {
    const css = `
      .btn:focus-visible { outline: 2px solid red; }
    `
    const objects = extractFigmaObjects(css)
    expect(objects[1].friendlyLabel).toBe('Focus-Visible')
  })

  it('omits a state entirely when its only declarations are state-modifier shorthands resolved away', () => {
    // Rule with no declarations -- should not generate an override block.
    const css = `
      .btn:hover { }
    `
    const objects = extractFigmaObjects(css)
    expect(objects).toEqual([
      { stateKey: null, friendlyLabel: 'Base', overrideCss: null },
    ])
  })

  it('produces byte-identical output for the same input (determinism)', () => {
    const css = `
      .btn { background: white; }
      .btn:hover { background: blue; }
      .btn:focus { outline: 2px solid red; }
    `
    const a = extractFigmaObjects(css)
    const b = extractFigmaObjects(css)
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
  })
})
