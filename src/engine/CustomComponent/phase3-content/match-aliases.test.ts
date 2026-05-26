/**
 * @file match-aliases unit tests — bridges walker node origin + descriptor to AliasEntry[]
 * @module engine/custom-component/phase3-content/match-aliases.test
 * @category test
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.1.b — initial matching helper coverage
 */

import { describe, it, expect } from 'vitest'
import { findAliasForNode } from './match-aliases'
import type { AliasEntry } from './alias-builder'
import type { PropertyDescriptor } from './style-to-figma'
import { PROPERTY_REGISTRY } from './style-to-figma'

function descriptorFor(key: string): PropertyDescriptor {
  const d = PROPERTY_REGISTRY.find((x) => x.aliasKey === key)
  if (!d) throw new Error(`descriptor ${key} not found`)
  return d
}

function makeAlias(overrides: Partial<AliasEntry> = {}): AliasEntry {
  return {
    name: 'center-height',
    category: 'Size',
    figmaPath: 'CustomComponents/Knob/Size/center-height',
    resolvedType: 'FLOAT',
    primitiveTokenName: 'size-10',
    literalValue: 208,
    bindings: [{ selector: '.center', property: 'height', matchIndex: 0 }],
    ...overrides,
  }
}

describe('findAliasForNode', () => {
  it('matches by class name + property suffix', () => {
    const alias = makeAlias()
    const result = findAliasForNode({
      classNames: ['center'],
      descriptor: descriptorFor('height'),
      aliases: [alias],
    })
    expect(result).toBe(alias)
  })

  it('translates fill descriptor to background suffix', () => {
    const alias = makeAlias({
      name: 'center-background',
      category: 'Color',
      figmaPath: 'CustomComponents/Knob/Color/center-background',
      resolvedType: 'COLOR',
      primitiveTokenName: null,
      literalValue: '#000000',
      bindings: [{ selector: '.center', property: 'background-color', matchIndex: 0 }],
    })
    const result = findAliasForNode({
      classNames: ['center'],
      descriptor: descriptorFor('fill'),
      aliases: [alias],
    })
    expect(result).toBe(alias)
  })

  it('translates corner-radius to radius suffix', () => {
    const alias = makeAlias({
      name: 'center-radius',
      category: 'Shape',
      figmaPath: 'CustomComponents/Knob/Shape/center-radius',
      resolvedType: 'FLOAT',
      primitiveTokenName: null,
      literalValue: 12,
      bindings: [{ selector: '.center', property: 'border-radius', matchIndex: 0 }],
    })
    const result = findAliasForNode({
      classNames: ['center'],
      descriptor: descriptorFor('corner-radius'),
      aliases: [alias],
    })
    expect(result).toBe(alias)
  })

  it('returns null when class names do not match any binding', () => {
    const alias = makeAlias()
    const result = findAliasForNode({
      classNames: ['other'],
      descriptor: descriptorFor('height'),
      aliases: [alias],
    })
    expect(result).toBeNull()
  })

  it('returns null when descriptor has no CSS-source suffix (walker-only)', () => {
    const alias = makeAlias()
    const result = findAliasForNode({
      classNames: ['center'],
      descriptor: descriptorFor('opacity'),
      aliases: [alias],
    })
    expect(result).toBeNull()
  })

  it('prefers width+height collapsed `size` alias when present', () => {
    const sizeAlias = makeAlias({
      name: 'center-size',
      bindings: [
        { selector: '.center', property: 'width', matchIndex: 0 },
        { selector: '.center', property: 'height', matchIndex: 0 },
      ],
    })
    const result = findAliasForNode({
      classNames: ['center'],
      descriptor: descriptorFor('width'),
      aliases: [sizeAlias],
    })
    expect(result).toBe(sizeAlias)
  })

  it('tries every class name on the node', () => {
    const alias = makeAlias({
      bindings: [{ selector: '.inner', property: 'height', matchIndex: 0 }],
    })
    const result = findAliasForNode({
      classNames: ['center', 'inner'],
      descriptor: descriptorFor('height'),
      aliases: [alias],
    })
    expect(result).toBe(alias)
  })

  it('returns null when classNames is empty (tag-only node)', () => {
    const alias = makeAlias()
    const result = findAliasForNode({
      classNames: [],
      descriptor: descriptorFor('height'),
      aliases: [alias],
    })
    expect(result).toBeNull()
  })
})
