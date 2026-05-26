/**
 * @file figma-emitter unit tests — walker spec + aliases → use_figma payload
 * @module engine/custom-component/phase3-content/figma-emitter.test
 * @category test
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.1.c — single-state emitter coverage
 */

import { describe, it, expect } from 'vitest'
import { emitFigmaPayload, emitFigmaComponentSet } from './figma-emitter'
import type { WalkerNode } from './walker-types'
import type { AliasEntry } from './alias-builder'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'

function makeNode(overrides: Partial<WalkerNode> = {}): WalkerNode {
  return {
    type: 'FRAME',
    name: 'root',
    origin: { tagName: 'div', classNames: ['root'], role: 'root' },
    width: 100,
    height: 100,
    x: 0,
    y: 0,
    rotation: 0,
    opacity: 1,
    fills: [],
    strokes: [],
    strokeWeight: null,
    cornerRadius: null,
    text: null,
    layout: null,
    children: [],
    ...overrides,
  }
}

const NO_TOKENS: readonly SystemTokenManifestEntry[] = []

describe('emitFigmaPayload', () => {
  it('produces a payload for a single node tree', () => {
    const result = emitFigmaPayload({
      componentName: 'Empty',
      walkerRoot: makeNode(),
      aliases: [],
      systemTokens: NO_TOKENS,
    })
    expect(result.payload).toContain('__schwarzgewaltInterpret(')
    expect(result.nodeCount).toBe(1)
    // width + height synthetic walker-only aliases (every property binds)
    expect(result.aliasCount).toBe(2)
  })

  it('binds walker node fill to a matching CSS-source alias', () => {
    const fillAlias: AliasEntry = {
      name: 'center-background',
      category: 'Color',
      figmaPath: 'CustomComponents/Knob/Color/center-background',
      resolvedType: 'COLOR',
      primitiveTokenName: null,
      literalValue: '#FF0000',
      bindings: [{ selector: '.center', property: 'background-color', matchIndex: 0 }],
    }
    const node = makeNode({
      origin: { tagName: 'div', classNames: ['center'], role: 'center' },
      fills: [{ type: 'SOLID', color: { r: 1, g: 0, b: 0, a: 1 } }],
    })
    const result = emitFigmaPayload({
      componentName: 'Knob',
      walkerRoot: node,
      aliases: [fillAlias],
      systemTokens: NO_TOKENS,
    })
    expect(result.payload).toContain('CustomComponents/Knob/Color/center-background')
    expect(result.payload).toContain('"fills":"CustomComponents/Knob/Color/center-background"')
    // 1 CSS-source fill alias + 2 synthetic walker-only size aliases (width, height)
    expect(result.aliasCount).toBe(3)
  })

  it('creates a synthetic walker-only alias for opacity', () => {
    const node = makeNode({
      origin: { tagName: 'div', classNames: ['shade'], role: 'shade' },
      opacity: 0.5,
    })
    const result = emitFigmaPayload({
      componentName: 'Knob',
      walkerRoot: node,
      aliases: [],
      systemTokens: NO_TOKENS,
    })
    expect(result.payload).toContain('CustomComponents/Knob/Effect/shade-opacity')
    expect(result.payload).toContain('"opacity":"CustomComponents/Knob/Effect/shade-opacity"')
    // width + height + opacity synthetic aliases
    expect(result.aliasCount).toBe(3)
  })

  it('recurses into children and emits aliases for each named element', () => {
    const child = makeNode({
      type: 'RECTANGLE',
      origin: { tagName: 'div', classNames: ['tick'], role: 'tick' },
      cornerRadius: 4,
    })
    const root = makeNode({
      origin: { tagName: 'div', classNames: ['knob'], role: 'knob' },
      children: [child],
    })
    const result = emitFigmaPayload({
      componentName: 'Knob',
      walkerRoot: root,
      aliases: [],
      systemTokens: NO_TOKENS,
    })
    expect(result.nodeCount).toBe(2)
    expect(result.payload).toContain('CustomComponents/Knob/Shape/tick-corner-radius')
  })

  it('preserves byte-identical payload across repeated calls (determinism)', () => {
    const node = makeNode({
      origin: { tagName: 'div', classNames: ['c'], role: 'c' },
      cornerRadius: 8,
      opacity: 0.5,
    })
    const run1 = emitFigmaPayload({
      componentName: 'Det',
      walkerRoot: node,
      aliases: [],
      systemTokens: NO_TOKENS,
    })
    const run2 = emitFigmaPayload({
      componentName: 'Det',
      walkerRoot: node,
      aliases: [],
      systemTokens: NO_TOKENS,
    })
    expect(run1.payload).toBe(run2.payload)
  })

  it('passes systemTokens through so VARIABLE_ALIAS lookup can succeed at runtime', () => {
    const sizeToken: SystemTokenManifestEntry = {
      id: 'sys-1',
      name: 'size-10',
      type: 'number',
      value: 208,
      collection: 'sizing',
    }
    const heightAlias: AliasEntry = {
      name: 'center-height',
      category: 'Size',
      figmaPath: 'CustomComponents/Knob/Size/center-height',
      resolvedType: 'FLOAT',
      primitiveTokenName: 'size-10',
      literalValue: 208,
      bindings: [{ selector: '.center', property: 'height', matchIndex: 0 }],
    }
    const node = makeNode({
      origin: { tagName: 'div', classNames: ['center'], role: 'center' },
      width: 208,
      height: 208,
    })
    const result = emitFigmaPayload({
      componentName: 'Knob',
      walkerRoot: node,
      aliases: [heightAlias],
      systemTokens: [sizeToken],
    })
    expect(result.payload).toContain('center-height')
    expect(result.payload).toContain('primitiveTokenName')
  })

  it('does not synthesize aliases for descriptors that produce absent values', () => {
    const node = makeNode({
      origin: { tagName: 'div', classNames: ['x'], role: 'x' },
      opacity: 1, // absent (default)
      cornerRadius: null, // absent
    })
    const result = emitFigmaPayload({
      componentName: 'Skip',
      walkerRoot: node,
      aliases: [],
      systemTokens: NO_TOKENS,
    })
    expect(result.aliasCount).toBe(2) // width + height synthetic; no opacity/corner
    expect(result.payload).not.toContain('x-opacity')
    expect(result.payload).not.toContain('x-corner-radius')
  })
})

describe('emitFigmaComponentSet', () => {
  it('emits one variant per walker state', () => {
    const baseRoot = makeNode({ origin: { tagName: 'div', classNames: ['knob'], role: 'knob' } })
    const hoverRoot = makeNode({ origin: { tagName: 'div', classNames: ['knob'], role: 'knob' } })
    const result = emitFigmaComponentSet({
      componentName: 'Knob',
      capture: {
        componentName: 'Knob',
        states: [
          { stateKey: 'Base', root: baseRoot },
          { stateKey: 'Hover', root: hoverRoot },
        ],
      },
      aliasesByState: { Base: [], Hover: [] },
      systemTokens: NO_TOKENS,
    })
    expect(result.variantCount).toBe(2)
    expect(result.modeOrder).toEqual(['Base', 'Hover'])
    expect(result.payload).toContain('__schwarzgewaltInterpretComponentSet(')
    expect(result.payload).toContain('"stateKey":"Base"')
    expect(result.payload).toContain('"stateKey":"Hover"')
  })

  it('treats null stateKey as Base', () => {
    const root = makeNode()
    const result = emitFigmaComponentSet({
      componentName: 'X',
      capture: {
        componentName: 'X',
        states: [{ stateKey: null, root }],
      },
      aliasesByState: {},
      systemTokens: NO_TOKENS,
    })
    expect(result.modeOrder).toEqual(['Base'])
    expect(result.payload).toContain('"stateKey":"Base"')
  })

  it('decorates variants and injects shared aliases (single-mode, no addMode)', () => {
    // Each variant runs through `decorate()` so synthetic aliases land in the variable block
    // and variant nodes carry boundVariables. Aliases are deduplicated by figmaPath, so the
    // shared center-opacity alias is created once even when two variants reference it.
    // `addMode` is never called -- we deliberately stay on the single default mode that
    // every Figma plan supports. `setValueForMode` IS emitted (setting the value on that
    // single mode is how `inject-aliases.ts` writes each variable's initial value).
    const baseRoot = makeNode({
      origin: { tagName: 'div', classNames: ['center'], role: 'center' },
      opacity: 0.5,
    })
    const hoverRoot = makeNode({
      origin: { tagName: 'div', classNames: ['center'], role: 'center' },
      opacity: 0.8,
    })
    const result = emitFigmaComponentSet({
      componentName: 'Knob',
      capture: {
        componentName: 'Knob',
        states: [
          { stateKey: 'Base', root: baseRoot },
          { stateKey: 'Hover', root: hoverRoot },
        ],
      },
      aliasesByState: { Base: [], Hover: [] },
      systemTokens: NO_TOKENS,
    })
    expect(result.aliasCount).toBeGreaterThan(0)
    expect(result.payload).toContain('CustomComponents/Knob/Effect/center-opacity')
    expect(result.payload).not.toContain('addMode')
    expect(result.payload).toContain('"stateKey":"Base"')
    expect(result.payload).toContain('"stateKey":"Hover"')
  })

  it('produces byte-identical payload across runs (determinism)', () => {
    const root = makeNode({
      origin: { tagName: 'div', classNames: ['a'], role: 'a' },
      cornerRadius: 4,
    })
    const input = {
      componentName: 'Det',
      capture: {
        componentName: 'Det',
        states: [
          { stateKey: 'Base', root },
          { stateKey: 'Hover', root },
        ],
      },
      aliasesByState: { Base: [], Hover: [] },
      systemTokens: NO_TOKENS,
    }
    const a = emitFigmaComponentSet(input)
    const b = emitFigmaComponentSet(input)
    expect(a.payload).toBe(b.payload)
  })
})
