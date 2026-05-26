/**
 * @file Slot classifier unit tests — verifies pure node-snapshot → SlotTree mapping
 * @module engine/figma/slot-classifier.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import { classifySection, type NodeSnapshot } from './slot-classifier'

const section = (children: NodeSnapshot[], overrides: Partial<NodeSnapshot> = {}): NodeSnapshot => ({
  id: 'sec',
  type: 'FRAME',
  name: 'header-01',
  children,
  ...overrides,
})

describe('classifySection — empty + identity', () => {
  it('returns empty slot list for a section with no children', () => {
    const tree = classifySection(section([]))
    expect(tree).toEqual({ sectionNodeId: 'sec', sectionName: 'header-01', slots: [] })
  })

  it('preserves section identity in the tree output', () => {
    const tree = classifySection(section([], { id: 'figma:42', name: 'contents-07' }))
    expect(tree.sectionNodeId).toBe('figma:42')
    expect(tree.sectionName).toBe('contents-07')
  })
})

describe('classifySection — TEXT nodes', () => {
  it('classifies a raw TEXT child as a text slot', () => {
    const tree = classifySection(section([
      { id: 'n1', type: 'TEXT', name: 'heading', characters: 'Schwarzgewalt' },
    ]))
    expect(tree.slots).toEqual([
      { kind: 'text', id: 'n1', nodeId: 'n1', label: 'Heading', current: 'Schwarzgewalt' },
    ])
  })

  it('handles missing characters as empty string', () => {
    const tree = classifySection(section([
      { id: 'n1', type: 'TEXT', name: 'lead' },
    ]))
    expect(tree.slots[0]).toMatchObject({ current: '' })
  })

  it('Title-cases hyphen and underscore separated names', () => {
    const tree = classifySection(section([
      { id: 'n1', type: 'TEXT', name: 'cta-label', characters: 'x' },
      { id: 'n2', type: 'TEXT', name: 'sub_heading', characters: 'y' },
    ]))
    expect(tree.slots[0].label).toBe('Cta Label')
    expect(tree.slots[1].label).toBe('Sub Heading')
  })

  it('skips nodes whose name starts with underscore', () => {
    const tree = classifySection(section([
      { id: 'n1', type: 'TEXT', name: '_decorative', characters: 'ignore' },
      { id: 'n2', type: 'TEXT', name: 'heading', characters: 'keep' },
    ]))
    expect(tree.slots).toHaveLength(1)
    expect(tree.slots[0].nodeId).toBe('n2')
  })

  it('walks nested frames and discovers TEXT descendants', () => {
    const tree = classifySection(section([
      {
        id: 'group',
        type: 'FRAME',
        name: 'inner',
        children: [
          { id: 'deep', type: 'TEXT', name: 'body', characters: 'deep text' },
        ],
      },
    ]))
    expect(tree.slots).toHaveLength(1)
    expect(tree.slots[0].nodeId).toBe('deep')
  })
})

describe('classifySection — INSTANCE component properties', () => {
  it('emits instance-text slots for TEXT-typed component properties', () => {
    const tree = classifySection(section([
      {
        id: 'navbar',
        type: 'INSTANCE',
        name: 'Navbar',
        componentProperties: {
          'Logo Text': { type: 'TEXT', value: 'Schwarzgewalt' },
          'CTA Label': { type: 'TEXT', value: 'Get started' },
        },
      },
    ]))
    expect(tree.slots).toHaveLength(2)
    expect(tree.slots).toContainEqual({
      kind: 'instance-text',
      id: 'navbar::Logo Text',
      nodeId: 'navbar',
      propertyKey: 'Logo Text',
      label: 'Navbar / Logo Text',
      current: 'Schwarzgewalt',
    })
  })

  it('strips Figma\'s #ID:idx suffix from labels but keeps it in id/propertyKey', () => {
    const tree = classifySection(section([
      {
        id: 'btn',
        type: 'INSTANCE',
        name: 'Button',
        componentProperties: {
          'Label#1234:0': { type: 'TEXT', value: 'Click me' },
        },
      },
    ]))
    expect(tree.slots[0].label).toBe('Button / Label')
    expect(tree.slots[0].id).toBe('btn::Label#1234:0')
    expect((tree.slots[0] as { propertyKey: string }).propertyKey).toBe('Label#1234:0')
  })

  it('emits instance-text + instance-icon slots (BOOLEAN + VARIANT skipped)', () => {
    const tree = classifySection(section([
      {
        id: 'btn',
        type: 'INSTANCE',
        name: 'Button',
        componentProperties: {
          'Label': { type: 'TEXT', value: 'x' },
          'Icon': { type: 'INSTANCE_SWAP', value: 'icon-component-key' },
          'Show Icon': { type: 'BOOLEAN', value: true },
          'Variant': { type: 'VARIANT', value: 'primary' },
        },
      },
    ]))
    expect(tree.slots).toHaveLength(2)
    const kinds = tree.slots.map((s) => s.kind).sort()
    expect(kinds).toEqual(['instance-icon', 'instance-text'])
  })

  it('does NOT recurse into INSTANCE children — instance-text property is the canonical edit surface', () => {
    const tree = classifySection(section([
      {
        id: 'card',
        type: 'INSTANCE',
        name: 'Card',
        componentProperties: { 'Title': { type: 'TEXT', value: 'Outer' } },
        children: [
          // Property-bound TEXT child — must NOT appear as a separate slot to avoid duplication.
          { id: 'inner-text', type: 'TEXT', name: 'inner', characters: 'Outer' },
        ],
      },
    ]))
    expect(tree.slots).toHaveLength(1)
    expect(tree.slots[0].kind).toBe('instance-text')
  })

  it('walks past intermediate FRAMEs to reach nested INSTANCEs (header-05 / Navbar shape)', () => {
    const tree = classifySection(section([
      {
        id: 'primary-nav',
        type: 'FRAME',
        name: 'PrimaryNav',
        children: [
          {
            id: 'navlink-1',
            type: 'INSTANCE',
            name: 'NavLink1',
            componentProperties: { 'Label#5:2456': { type: 'TEXT', value: 'Home' } },
            children: [
              { id: 'inner', type: 'TEXT', name: 'label', characters: 'Home' },
            ],
          },
          {
            id: 'navlink-2',
            type: 'INSTANCE',
            name: 'NavLink2',
            componentProperties: { 'Label#5:2456': { type: 'TEXT', value: 'About' } },
          },
        ],
      },
    ]))
    expect(tree.slots).toHaveLength(2)
    expect(tree.slots.every((s) => s.kind === 'instance-text')).toBe(true)
  })

  it('emits TEXT props on the section root when section itself is an INSTANCE (Navbar root)', () => {
    const sectionTree = classifySection({
      id: 'navbar',
      type: 'INSTANCE',
      name: 'header-05',
      componentProperties: { 'Logo Text': { type: 'TEXT', value: 'Brand' } },
      children: [],
    })
    expect(sectionTree.slots).toHaveLength(1)
    expect(sectionTree.slots[0].kind).toBe('instance-text')
    expect((sectionTree.slots[0] as { propertyKey: string }).propertyKey).toBe('Logo Text')
  })
})

describe('classifySection — image slots (v1.5)', () => {
  it('emits image slot for RECTANGLE with image-like name', () => {
    const tree = classifySection(section([
      { id: 'r1', type: 'RECTANGLE', name: 'image' },
      { id: 'r2', type: 'RECTANGLE', name: 'logo' },
    ]))
    expect(tree.slots).toHaveLength(2)
    expect(tree.slots.every((s) => s.kind === 'image')).toBe(true)
  })

  it('emits image slot when fillKind is image, regardless of name', () => {
    const tree = classifySection(section([
      { id: 'r1', type: 'RECTANGLE', name: 'background', fillKind: 'image' },
    ]))
    expect(tree.slots).toHaveLength(1)
    expect(tree.slots[0].kind).toBe('image')
  })

  it('emits image slot for FRAME with image fill (Navbar Brand pattern)', () => {
    const tree = classifySection(section([
      { id: 'brand', type: 'FRAME', name: 'Brand', fillKind: 'image' },
    ]))
    expect(tree.slots).toHaveLength(1)
    expect(tree.slots[0].kind).toBe('image')
    expect(tree.slots[0].label).toBe('Brand')
  })

  it('does not emit image slot for plain FRAME (layout container) without image fill', () => {
    const tree = classifySection(section([
      { id: 'wrap', type: 'FRAME', name: 'logo', fillKind: 'none' },
    ]))
    expect(tree.slots).toEqual([])
  })

  it('skips RECTANGLE with neither image-like name nor IMAGE fill', () => {
    const tree = classifySection(section([
      { id: 'r1', type: 'RECTANGLE', name: 'spacer', fillKind: 'solid' },
    ]))
    expect(tree.slots).toEqual([])
  })

  it('skips bare INSTANCE without componentProperties', () => {
    const tree = classifySection(section([
      { id: 'i1', type: 'INSTANCE', name: 'Icon' },
    ]))
    expect(tree.slots).toEqual([])
  })
})

describe('classifySection — mixed realistic header-01-like tree', () => {
  it('produces text + instance-text slots in walk order', () => {
    const tree = classifySection(section([
      {
        id: 'navbar',
        type: 'INSTANCE',
        name: 'Navbar',
        componentProperties: {
          'Logo Text': { type: 'TEXT', value: 'Brand' },
          'Nav 1': { type: 'TEXT', value: 'Home' },
          'Nav 2': { type: 'TEXT', value: 'Pricing' },
          'CTA': { type: 'TEXT', value: 'Sign up' },
        },
      },
      { id: 'tagline', type: 'TEXT', name: 'tagline', characters: 'Below the fold' },
    ]))
    expect(tree.slots).toHaveLength(5)
    expect(tree.slots[tree.slots.length - 1].kind).toBe('text')
  })
})
