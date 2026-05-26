/**
 * @file Style-to-figma registry unit tests — coverage of property descriptors + extractors
 * @module engine/custom-component/phase3-content/style-to-figma.test
 * @category test
 * @last-updated 2026-05-14T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 2 — registry shape, descriptorsFor filtering, extract value shapes, aliasName format
 */

import { describe, it, expect } from 'vitest'
import {
  PROPERTY_REGISTRY,
  descriptorsFor,
  aliasName,
  toAliasBuilderSuffix,
  type PropertyDescriptor,
} from './style-to-figma'
import type { WalkerNode } from './walker-types'

function makeFrameNode(overrides: Partial<WalkerNode> = {}): WalkerNode {
  return {
    type: 'FRAME',
    name: 'frame',
    origin: { tagName: 'div', classNames: ['frame'], role: 'frame' },
    width: 100,
    height: 50,
    x: 0,
    y: 0,
    rotation: 0,
    opacity: 1,
    fills: [{ type: 'SOLID', color: { r: 1, g: 0, b: 0, a: 1 } }],
    strokes: [],
    strokeWeight: null,
    cornerRadius: 8,
    text: null,
    layout: null,
    children: [],
    ...overrides,
  }
}

function makeTextNode(overrides: Partial<WalkerNode> = {}): WalkerNode {
  return {
    type: 'TEXT',
    name: 'label',
    origin: { tagName: 'span', classNames: ['label'], role: 'label' },
    width: 80,
    height: 16,
    x: 0,
    y: 0,
    rotation: 0,
    opacity: 1,
    fills: [],
    strokes: [],
    strokeWeight: null,
    cornerRadius: null,
    text: {
      characters: 'Hello',
      fontFamily: 'Inter',
      fontSize: 14,
      fontWeight: 500,
      lineHeight: 20,
      letterSpacing: 0.5,
    },
    layout: null,
    children: [],
    ...overrides,
  }
}

describe('PROPERTY_REGISTRY', () => {
  it('has unique alias keys', () => {
    const seen = new Set<string>()
    for (const d of PROPERTY_REGISTRY) {
      // padding-* and font-* are unique because they namespace by name.
      expect(seen.has(d.aliasKey)).toBe(false)
      seen.add(d.aliasKey)
    }
  })

  it('covers the documented v1 set', () => {
    const keys = PROPERTY_REGISTRY.map((d) => d.aliasKey).sort()
    expect(keys).toContain('width')
    expect(keys).toContain('height')
    expect(keys).toContain('fill')
    expect(keys).toContain('stroke')
    expect(keys).toContain('stroke-weight')
    expect(keys).toContain('corner-radius')
    expect(keys).toContain('opacity')
    expect(keys).toContain('font-family')
    expect(keys).toContain('font-size')
    expect(keys).not.toContain('font-weight')
    expect(keys).toContain('line-height')
    expect(keys).toContain('letter-spacing')
    expect(keys).toContain('padding-top')
    expect(keys).toContain('padding-right')
    expect(keys).toContain('padding-bottom')
    expect(keys).toContain('padding-left')
    expect(keys).toContain('item-spacing')
  })
})

describe('descriptorsFor', () => {
  it('returns universal + frame-only properties for FRAME', () => {
    const list = descriptorsFor('FRAME')
    const keys = list.map((d) => d.aliasKey)
    expect(keys).toContain('width')
    expect(keys).toContain('corner-radius')
    expect(keys).toContain('padding-top')
    expect(keys).toContain('item-spacing')
    expect(keys).not.toContain('font-size')
  })

  it('returns text-only properties for TEXT', () => {
    const list = descriptorsFor('TEXT')
    const keys = list.map((d) => d.aliasKey)
    expect(keys).toContain('font-size')
    expect(keys).toContain('line-height')
    expect(keys).not.toContain('padding-top')
    expect(keys).not.toContain('item-spacing')
    expect(keys).not.toContain('corner-radius')
  })

  it('returns no corner-radius for ELLIPSE', () => {
    const list = descriptorsFor('ELLIPSE')
    expect(list.map((d) => d.aliasKey)).not.toContain('corner-radius')
  })

  it('returns corner-radius for RECTANGLE', () => {
    const list = descriptorsFor('RECTANGLE')
    expect(list.map((d) => d.aliasKey)).toContain('corner-radius')
  })
})

describe('aliasName', () => {
  it('builds the canonical path matching alias-builder format', () => {
    expect(aliasName('Knob', 'Size', 'center', 'height')).toBe('CustomComponents/Knob/Size/center-height')
    expect(aliasName('Card', 'Color', 'icon', 'fill')).toBe('CustomComponents/Card/Color/icon-fill')
  })

  it('routes opacity through Effect category', () => {
    expect(aliasName('Knob', 'Effect', 'root', 'opacity')).toBe('CustomComponents/Knob/Effect/root-opacity')
  })

  it('sanitises the component name', () => {
    expect(aliasName('  My Comp!! ', 'Size', 'root', 'width')).toBe('CustomComponents/My Comp/Size/root-width')
  })
})

describe('toAliasBuilderSuffix', () => {
  it('maps colour-class keys to alias-builder suffixes', () => {
    expect(toAliasBuilderSuffix('fill')).toBe('background')
    expect(toAliasBuilderSuffix('stroke')).toBe('border')
  })

  it('maps shape and border keys', () => {
    expect(toAliasBuilderSuffix('corner-radius')).toBe('radius')
    expect(toAliasBuilderSuffix('stroke-weight')).toBe('border-width')
  })

  it('maps layout keys', () => {
    expect(toAliasBuilderSuffix('item-spacing')).toBe('gap')
    expect(toAliasBuilderSuffix('padding-top')).toBe('padding-top')
  })

  it('returns identity for width/height', () => {
    expect(toAliasBuilderSuffix('width')).toBe('width')
    expect(toAliasBuilderSuffix('height')).toBe('height')
  })

  it('returns null for walker-only keys (no CSS-source counterpart)', () => {
    expect(toAliasBuilderSuffix('opacity')).toBeNull()
    expect(toAliasBuilderSuffix('font-family')).toBeNull()
    expect(toAliasBuilderSuffix('font-size')).toBeNull()
    expect(toAliasBuilderSuffix('line-height')).toBeNull()
    expect(toAliasBuilderSuffix('letter-spacing')).toBeNull()
  })

  it('returns null for unknown keys', () => {
    expect(toAliasBuilderSuffix('unknown-key')).toBeNull()
  })
})

function findDescriptor(key: string): PropertyDescriptor {
  const d = PROPERTY_REGISTRY.find((x) => x.aliasKey === key)
  if (!d) throw new Error(`descriptor ${key} not found`)
  return d
}

describe('extract', () => {
  it('extracts width and height as numbers', () => {
    const node = makeFrameNode({ width: 208, height: 100 })
    expect(findDescriptor('width').extract(node)).toEqual({ kind: 'number', value: 208 })
    expect(findDescriptor('height').extract(node)).toEqual({ kind: 'number', value: 100 })
  })

  it('extracts first fill as color', () => {
    const node = makeFrameNode()
    expect(findDescriptor('fill').extract(node)).toEqual({
      kind: 'color',
      value: { r: 1, g: 0, b: 0, a: 1 },
    })
  })

  it('returns absent for fill when fills empty', () => {
    const node = makeFrameNode({ fills: [] })
    expect(findDescriptor('fill').extract(node)).toEqual({ kind: 'absent' })
  })

  it('returns absent for opacity when value is 1 (no need to alias the default)', () => {
    const node = makeFrameNode({ opacity: 1 })
    expect(findDescriptor('opacity').extract(node)).toEqual({ kind: 'absent' })
  })

  it('returns number for non-default opacity', () => {
    const node = makeFrameNode({ opacity: 0.5 })
    expect(findDescriptor('opacity').extract(node)).toEqual({ kind: 'number', value: 0.5 })
  })

  it('returns absent for corner-radius when null', () => {
    const node = makeFrameNode({ cornerRadius: null })
    expect(findDescriptor('corner-radius').extract(node)).toEqual({ kind: 'absent' })
  })

  it('extracts text typography properties (font-weight excluded — text style applied directly)', () => {
    const node = makeTextNode()
    expect(findDescriptor('font-family').extract(node)).toEqual({ kind: 'string', value: 'Inter' })
    expect(findDescriptor('font-size').extract(node)).toEqual({ kind: 'number', value: 14 })
    expect(findDescriptor('line-height').extract(node)).toEqual({ kind: 'number', value: 20 })
    expect(findDescriptor('letter-spacing').extract(node)).toEqual({ kind: 'number', value: 0.5 })
    expect(PROPERTY_REGISTRY.find((d) => d.aliasKey === 'font-weight')).toBeUndefined()
  })

  it('extracts layout padding and item spacing', () => {
    const node = makeFrameNode({
      layout: {
        mode: 'HORIZONTAL',
        itemSpacing: 12,
        paddingTop: 4,
        paddingRight: 8,
        paddingBottom: 4,
        paddingLeft: 8,
        primaryAlign: 'CENTER',
        counterAlign: 'CENTER',
      },
    })
    expect(findDescriptor('padding-top').extract(node)).toEqual({ kind: 'number', value: 4 })
    expect(findDescriptor('padding-right').extract(node)).toEqual({ kind: 'number', value: 8 })
    expect(findDescriptor('item-spacing').extract(node)).toEqual({ kind: 'number', value: 12 })
  })

  it('returns absent for padding when no layout', () => {
    const node = makeFrameNode({ layout: null })
    expect(findDescriptor('padding-top').extract(node)).toEqual({ kind: 'absent' })
    expect(findDescriptor('item-spacing').extract(node)).toEqual({ kind: 'absent' })
  })
})
