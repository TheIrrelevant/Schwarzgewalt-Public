/**
 * @file Walker pure-helper unit tests -- DOM-independent coverage of parsers and classifiers
 * @module engine/custom-component/phase3-content/walker.test
 * @category test
 * @last-updated 2026-05-14T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 1 -- parseColor, extractRotation, mapJustify, mapAlign, classifyNodeType, deriveRole, resolveCornerRadius, stripFontFamily
 */

import { describe, it, expect } from 'vitest'
import {
  parseColor,
  parseHexColor,
  parsePx,
  roundTo,
  extractRotation,
  mapJustify,
  mapAlign,
  isFlexOrGrid,
  classifyNodeType,
  deriveRole,
  stripFontFamily,
  resolveCornerRadius,
  computeLocalPosition,
  parsePseudoContent,
  synthesizePseudoNode,
  type PseudoStyleSnapshot,
} from './walker'

function pseudoStyle(overrides: Partial<PseudoStyleSnapshot> = {}): PseudoStyleSnapshot {
  return {
    width: '0px',
    height: '0px',
    backgroundColor: 'rgba(0, 0, 0, 0)',
    color: 'rgb(0, 0, 0)',
    borderTopWidth: '0px',
    borderTopStyle: 'none',
    borderTopColor: 'rgba(0, 0, 0, 0)',
    borderTopLeftRadius: '0px',
    opacity: '1',
    fontFamily: 'sans-serif',
    fontSize: '16px',
    fontWeight: '400',
    lineHeight: 'normal',
    letterSpacing: 'normal',
    display: 'inline',
    ...overrides,
  }
}

describe('parseColor', () => {
  it('parses rgb()', () => {
    expect(parseColor('rgb(255, 0, 0)')).toEqual({ r: 1, g: 0, b: 0, a: 1 })
  })

  it('parses rgba()', () => {
    expect(parseColor('rgba(0, 128, 255, 0.5)')).toEqual({ r: 0, g: 128 / 255, b: 1, a: 0.5 })
  })

  it('returns null for transparent', () => {
    expect(parseColor('transparent')).toBeNull()
    expect(parseColor('rgba(0, 0, 0, 0)')).toBeNull()
  })

  it('returns null for empty / unknown formats', () => {
    expect(parseColor('')).toBeNull()
    expect(parseColor('hsl(0, 100%, 50%)')).toBeNull()
    expect(parseColor('#ff0000')).toBeNull()
  })
})

describe('parsePx', () => {
  it('strips unit and returns number', () => {
    expect(parsePx('16px')).toBe(16)
    expect(parsePx('208px')).toBe(208)
    expect(parsePx('0px')).toBe(0)
  })

  it('returns 0 for non-numeric', () => {
    expect(parsePx('auto')).toBe(0)
    expect(parsePx('')).toBe(0)
  })
})

describe('roundTo', () => {
  it('rounds to decimals', () => {
    expect(roundTo(1.2345, 2)).toBe(1.23)
    expect(roundTo(1.5, 0)).toBe(2)
  })
})

describe('extractRotation', () => {
  it('returns 0 for none', () => {
    expect(extractRotation('none')).toBe(0)
    expect(extractRotation('')).toBe(0)
  })

  it('extracts and sign-flips matrix2d rotation', () => {
    // CSS rotate(38deg) -> matrix(0.788, 0.616, -0.616, 0.788, 0, 0). Figma = -38 deg.
    expect(extractRotation('matrix(0.788011, 0.615661, -0.615661, 0.788011, 0, 0)')).toBeCloseTo(-38, 1)
  })

  it('extracts matrix3d rotation', () => {
    // Identity but with 90deg Z-rotation in matrix3d form.
    const m = 'matrix3d(0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)'
    expect(extractRotation(m)).toBeCloseTo(-90, 1)
  })
})

describe('mapJustify', () => {
  it('maps CSS justify values to Figma primary alignment', () => {
    expect(mapJustify('flex-start')).toBe('MIN')
    expect(mapJustify('center')).toBe('CENTER')
    expect(mapJustify('flex-end')).toBe('MAX')
    expect(mapJustify('end')).toBe('MAX')
    expect(mapJustify('space-between')).toBe('SPACE_BETWEEN')
    expect(mapJustify('unknown')).toBe('MIN')
  })
})

describe('mapAlign', () => {
  it('maps CSS align values to Figma counter alignment', () => {
    expect(mapAlign('flex-start')).toBe('MIN')
    expect(mapAlign('center')).toBe('CENTER')
    expect(mapAlign('flex-end')).toBe('MAX')
    expect(mapAlign('stretch')).toBe('MIN')
  })
})

describe('isFlexOrGrid', () => {
  it('detects layout-emitting display values', () => {
    expect(isFlexOrGrid('flex')).toBe(true)
    expect(isFlexOrGrid('inline-flex')).toBe(true)
    expect(isFlexOrGrid('grid')).toBe(true)
    expect(isFlexOrGrid('inline-grid')).toBe(true)
    expect(isFlexOrGrid('block')).toBe(false)
    expect(isFlexOrGrid('inline-block')).toBe(false)
  })
})

describe('classifyNodeType', () => {
  it('returns TEXT for text leaves', () => {
    expect(
      classifyNodeType({
        width: 100,
        height: 20,
        cornerRadius: null,
        hasElementChildren: false,
        isTextLeaf: true,
        display: 'block',
      }),
    ).toBe('TEXT')
  })

  it('returns ELLIPSE for square with full corner radius and no children', () => {
    expect(
      classifyNodeType({
        width: 200,
        height: 200,
        cornerRadius: 100,
        hasElementChildren: false,
        isTextLeaf: false,
        display: 'block',
      }),
    ).toBe('ELLIPSE')
  })

  it('returns RECTANGLE for leaf without children, non-circle', () => {
    expect(
      classifyNodeType({
        width: 100,
        height: 50,
        cornerRadius: 4,
        hasElementChildren: false,
        isTextLeaf: false,
        display: 'block',
      }),
    ).toBe('RECTANGLE')
  })

  it('returns FRAME when node has element children', () => {
    expect(
      classifyNodeType({
        width: 200,
        height: 200,
        cornerRadius: 100,
        hasElementChildren: true,
        isTextLeaf: false,
        display: 'block',
      }),
    ).toBe('FRAME')
  })

  it('returns FRAME when display is flex even without children', () => {
    expect(
      classifyNodeType({
        width: 100,
        height: 50,
        cornerRadius: null,
        hasElementChildren: false,
        isTextLeaf: false,
        display: 'flex',
      }),
    ).toBe('FRAME')
  })
})

describe('deriveRole', () => {
  it('uses first class name when present', () => {
    const result = deriveRole({ tagName: 'div', classNames: ['center', 'inner'], index: 2, parentRole: 'knob' })
    expect(result.role).toBe('center')
    expect(result.classNames).toEqual(['center', 'inner'])
  })

  it('falls back to parent-role-child-N when no class', () => {
    const result = deriveRole({ tagName: 'div', classNames: [], index: 3, parentRole: 'knob' })
    expect(result.role).toBe('knob-child-3')
  })

  it('falls back to tag-N at root', () => {
    const result = deriveRole({ tagName: 'span', classNames: [], index: 0, parentRole: null })
    expect(result.role).toBe('span-0')
  })
})

describe('stripFontFamily', () => {
  it('returns first family without quotes', () => {
    expect(stripFontFamily('"Inter", sans-serif')).toBe('Inter')
    expect(stripFontFamily("'JetBrains Mono', monospace")).toBe('JetBrains Mono')
    expect(stripFontFamily('Arial')).toBe('Arial')
  })
})

describe('computeLocalPosition', () => {
  it('returns 0,0 for a rect aligned with parent origin', () => {
    expect(
      computeLocalPosition({
        rect: { left: 100, top: 200, width: 50, height: 50 },
        parentOrigin: { x: 100, y: 200 },
        computedWidth: 50,
        computedHeight: 50,
      }),
    ).toEqual({ x: 0, y: 0 })
  })

  it('returns offset from parent origin for non-rotated child', () => {
    // child at (110, 220) inside parent at (100, 200) -> local (10, 20)
    expect(
      computeLocalPosition({
        rect: { left: 110, top: 220, width: 50, height: 30 },
        parentOrigin: { x: 100, y: 200 },
        computedWidth: 50,
        computedHeight: 30,
      }),
    ).toEqual({ x: 10, y: 20 })
  })

  it('uses bbox center and unrotated size for a rotated element', () => {
    // A 50x50 box rotated 45 deg has bbox ~70.71x70.71 centred at the original centre.
    // Original unrotated top-left should still be (10, 20) inside the parent.
    const bboxSize = 50 * Math.SQRT2
    const bboxLeft = 110 + 25 - bboxSize / 2 // unrotated center.x = 110 + 25 = 135
    const bboxTop = 220 + 25 - bboxSize / 2
    expect(
      computeLocalPosition({
        rect: { left: bboxLeft, top: bboxTop, width: bboxSize, height: bboxSize },
        parentOrigin: { x: 100, y: 200 },
        computedWidth: 50,
        computedHeight: 50,
      }),
    ).toEqual({ x: 10, y: 20 })
  })

  it('rounds to 2 decimal places', () => {
    expect(
      computeLocalPosition({
        rect: { left: 100.123456, top: 200.987654, width: 10, height: 10 },
        parentOrigin: { x: 100, y: 200 },
        computedWidth: 10,
        computedHeight: 10,
      }),
    ).toEqual({ x: 0.12, y: 0.99 })
  })
})

describe('resolveCornerRadius', () => {
  it('returns null for empty or zero', () => {
    expect(resolveCornerRadius('', 100, 100)).toBeNull()
    expect(resolveCornerRadius('0px', 100, 100)).toBeNull()
  })

  it('returns px value directly', () => {
    expect(resolveCornerRadius('8px', 100, 50)).toBe(8)
  })

  it('resolves percentage against min(w,h)', () => {
    expect(resolveCornerRadius('50%', 200, 200)).toBe(100)
    expect(resolveCornerRadius('25%', 200, 100)).toBe(25)
  })
})

describe('parseHexColor', () => {
  it('parses #rrggbb', () => {
    expect(parseHexColor('#ff0000')).toEqual({ r: 1, g: 0, b: 0, a: 1 })
    expect(parseHexColor('#00ff00')).toEqual({ r: 0, g: 1, b: 0, a: 1 })
  })

  it('parses #rrggbbaa with alpha', () => {
    const c = parseHexColor('#ff000080')
    expect(c).not.toBeNull()
    expect(c!.r).toBe(1)
    expect(c!.a).toBeCloseTo(128 / 255, 4)
  })

  it('expands #rgb shorthand', () => {
    expect(parseHexColor('#f00')).toEqual({ r: 1, g: 0, b: 0, a: 1 })
    expect(parseHexColor('#0f0')).toEqual({ r: 0, g: 1, b: 0, a: 1 })
  })

  it('expands #rgba shorthand', () => {
    const c = parseHexColor('#f008')
    expect(c).not.toBeNull()
    expect(c!.r).toBe(1)
    expect(c!.a).toBeCloseTo(0x88 / 255, 4)
  })

  it('returns null for invalid length', () => {
    expect(parseHexColor('#ff')).toBeNull()
    expect(parseHexColor('#fffff')).toBeNull()
    expect(parseHexColor('#fffffffff')).toBeNull()
  })

  it('returns null for non-hex input', () => {
    expect(parseHexColor('')).toBeNull()
    expect(parseHexColor('red')).toBeNull()
    expect(parseHexColor('#zzzzzz')).toBeNull()
  })

  it('returns null for fully transparent', () => {
    expect(parseHexColor('#00000000')).toBeNull()
  })
})

describe('parsePseudoContent', () => {
  it('returns none for empty / none / normal', () => {
    expect(parsePseudoContent('').kind).toBe('none')
    expect(parsePseudoContent('none').kind).toBe('none')
    expect(parsePseudoContent('normal').kind).toBe('none')
    expect(parsePseudoContent('   ').kind).toBe('none')
  })

  it('parses double-quoted string content', () => {
    expect(parsePseudoContent('"hello"')).toEqual({ kind: 'text', value: 'hello' })
  })

  it('parses single-quoted string content', () => {
    expect(parsePseudoContent("'world'")).toEqual({ kind: 'text', value: 'world' })
  })

  it('parses empty string content (decorative pseudo)', () => {
    expect(parsePseudoContent('""')).toEqual({ kind: 'text', value: '' })
    expect(parsePseudoContent("''")).toEqual({ kind: 'text', value: '' })
  })

  it('unescapes embedded escaped quotes', () => {
    expect(parsePseudoContent('"say \\"hi\\""')).toEqual({ kind: 'text', value: 'say "hi"' })
  })

  it('marks url() / attr() / counter() as unsupported', () => {
    expect(parsePseudoContent('url(icon.svg)').kind).toBe('unsupported')
    expect(parsePseudoContent('attr(data-label)').kind).toBe('unsupported')
    expect(parsePseudoContent('counter(section)').kind).toBe('unsupported')
    expect(parsePseudoContent('counters(item, ".")').kind).toBe('unsupported')
  })

  it('marks open-quote / close-quote forms as unsupported', () => {
    expect(parsePseudoContent('open-quote').kind).toBe('unsupported')
    expect(parsePseudoContent('close-quote').kind).toBe('unsupported')
  })

  it('rejects unquoted bare keywords other than none/normal', () => {
    expect(parsePseudoContent('foo').kind).toBe('unsupported')
  })
})

describe('synthesizePseudoNode', () => {
  it('returns null for content.kind === none', () => {
    expect(
      synthesizePseudoNode({
        parentRole: 'btn',
        side: 'before',
        style: pseudoStyle(),
        content: { kind: 'none', value: '' },
      }),
    ).toBeNull()
  })

  it('returns null for content.kind === unsupported', () => {
    expect(
      synthesizePseudoNode({
        parentRole: 'btn',
        side: 'after',
        style: pseudoStyle({ width: '20px', height: '20px' }),
        content: { kind: 'unsupported', value: '' },
      }),
    ).toBeNull()
  })

  it('synthesizes TEXT node for non-empty quoted string content', () => {
    const node = synthesizePseudoNode({
      parentRole: 'btn',
      side: 'before',
      style: pseudoStyle({ fontSize: '14px', fontWeight: '700', color: 'rgb(255, 0, 0)' }),
      content: { kind: 'text', value: 'arrow' },
    })
    expect(node).not.toBeNull()
    expect(node!.type).toBe('TEXT')
    expect(node!.text).toEqual({
      characters: 'arrow',
      fontFamily: 'sans-serif',
      fontSize: 14,
      fontWeight: 700,
      lineHeight: null,
      letterSpacing: null,
    })
    expect(node!.origin.role).toBe('btn-before')
    expect(node!.origin.tagName).toBe('::before')
    expect(node!.name).toBe('btn-before')
  })

  it('synthesizes RECTANGLE for empty content with visual styling', () => {
    const node = synthesizePseudoNode({
      parentRole: 'check',
      side: 'after',
      style: pseudoStyle({
        width: '16px',
        height: '16px',
        backgroundColor: 'rgb(0, 0, 255)',
        borderTopLeftRadius: '4px',
      }),
      content: { kind: 'text', value: '' },
    })
    expect(node).not.toBeNull()
    expect(node!.type).toBe('RECTANGLE')
    expect(node!.fills).toEqual([{ type: 'SOLID', color: { r: 0, g: 0, b: 1, a: 1 } }])
    expect(node!.cornerRadius).toBe(4)
    expect(node!.width).toBe(16)
    expect(node!.height).toBe(16)
    expect(node!.origin.tagName).toBe('::after')
  })

  it('returns null for empty content with no visual styling and no dimensions', () => {
    expect(
      synthesizePseudoNode({
        parentRole: 'btn',
        side: 'before',
        style: pseudoStyle(),
        content: { kind: 'text', value: '' },
      }),
    ).toBeNull()
  })

  it('extracts stroke when border is set', () => {
    const node = synthesizePseudoNode({
      parentRole: 'btn',
      side: 'before',
      style: pseudoStyle({
        width: '10px',
        height: '10px',
        borderTopWidth: '2px',
        borderTopStyle: 'solid',
        borderTopColor: 'rgb(0, 128, 0)',
      }),
      content: { kind: 'text', value: '' },
    })
    expect(node).not.toBeNull()
    expect(node!.strokes).toEqual([{ type: 'SOLID', color: { r: 0, g: 128 / 255, b: 0, a: 1 } }])
    expect(node!.strokeWeight).toBe(2)
  })

  it('classifies as ELLIPSE when width==height with full corner radius', () => {
    const node = synthesizePseudoNode({
      parentRole: 'dot',
      side: 'before',
      style: pseudoStyle({
        width: '12px',
        height: '12px',
        backgroundColor: 'rgb(0, 0, 0)',
        borderTopLeftRadius: '50%',
      }),
      content: { kind: 'text', value: '' },
    })
    expect(node).not.toBeNull()
    expect(node!.type).toBe('ELLIPSE')
  })

  it('clamps opacity to [0, 1]', () => {
    const lo = synthesizePseudoNode({
      parentRole: 'x',
      side: 'before',
      style: pseudoStyle({ width: '10px', height: '10px', backgroundColor: 'rgb(0,0,0)', opacity: '-0.5' }),
      content: { kind: 'text', value: '' },
    })
    expect(lo!.opacity).toBe(0)
    const hi = synthesizePseudoNode({
      parentRole: 'x',
      side: 'after',
      style: pseudoStyle({ width: '10px', height: '10px', backgroundColor: 'rgb(0,0,0)', opacity: '2.5' }),
      content: { kind: 'text', value: '' },
    })
    expect(hi!.opacity).toBe(1)
  })

  it('positions at parent-local (0, 0) for v1 (bbox not exposed)', () => {
    const node = synthesizePseudoNode({
      parentRole: 'btn',
      side: 'before',
      style: pseudoStyle({ width: '8px', height: '8px', backgroundColor: 'rgb(0,0,0)' }),
      content: { kind: 'text', value: '' },
    })
    expect(node!.x).toBe(0)
    expect(node!.y).toBe(0)
    expect(node!.rotation).toBe(0)
  })
})
