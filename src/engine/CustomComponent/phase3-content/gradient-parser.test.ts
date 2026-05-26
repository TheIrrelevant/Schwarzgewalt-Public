/**
 * @file Tests for gradient-parser -- linear-gradient parsing + Figma transform building.
 * @module engine/custom-component/phase3-content/gradient-parser.test
 * @category test
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 4.3 -- linear-gradient v1 coverage
 */

import { describe, it, expect } from 'vitest'
import {
  parseLinearGradient,
  parseRadialGradient,
  gradientTransformFromAngle,
  radialGradientTransform,
  splitTopLevelArgs,
  splitStopTokens,
  parsePosition,
  fillStopPositions,
  parseRgbColor,
} from './gradient-parser'

describe('splitTopLevelArgs', () => {
  it('splits simple comma list', () => {
    expect(splitTopLevelArgs('a, b, c')).toEqual(['a', 'b', 'c'])
  })

  it('preserves commas inside parens', () => {
    expect(splitTopLevelArgs('rgb(0, 0, 0), rgb(255, 255, 255)')).toEqual([
      'rgb(0, 0, 0)',
      'rgb(255, 255, 255)',
    ])
  })
})

describe('parseRgbColor', () => {
  it('parses rgb / rgba', () => {
    expect(parseRgbColor('rgb(255, 0, 0)')).toEqual({ r: 1, g: 0, b: 0, a: 1 })
    expect(parseRgbColor('rgba(0, 0, 255, 0.5)')).toEqual({ r: 0, g: 0, b: 1, a: 0.5 })
  })

  it('returns null for fully transparent', () => {
    expect(parseRgbColor('rgba(0, 0, 0, 0)')).toBeNull()
  })

  it('returns null for non-rgb input', () => {
    expect(parseRgbColor('#ff0000')).toBeNull()
    expect(parseRgbColor('red')).toBeNull()
  })
})

describe('splitStopTokens', () => {
  it('separates colour function from positions', () => {
    expect(splitStopTokens('rgb(0, 0, 0) 50%')).toEqual({
      color: 'rgb(0, 0, 0)',
      positions: ['50%'],
    })
  })

  it('handles colour with no position', () => {
    expect(splitStopTokens('rgb(255, 255, 255)')).toEqual({
      color: 'rgb(255, 255, 255)',
      positions: [],
    })
  })

  it('supports double-position syntax', () => {
    const result = splitStopTokens('rgba(0,0,0,0.5) 0% 50%')
    expect(result.positions).toEqual(['0%', '50%'])
  })
})

describe('parsePosition', () => {
  it('parses percentage', () => {
    expect(parsePosition('50%')).toBe(0.5)
    expect(parsePosition('0%')).toBe(0)
    expect(parsePosition('100%')).toBe(1)
  })

  it('clamps out-of-range to [0, 1]', () => {
    expect(parsePosition('-10%')).toBe(0)
    expect(parsePosition('150%')).toBe(1)
  })

  it('returns null for px / unitless / non-numeric', () => {
    expect(parsePosition('50px')).toBeNull()
    expect(parsePosition('0.5')).toBeNull()
    expect(parsePosition('foo')).toBeNull()
  })
})

describe('fillStopPositions', () => {
  it('uses 0 and 1 for missing endpoints', () => {
    expect(fillStopPositions([null, null])).toEqual([0, 1])
  })

  it('distributes intermediate missing positions linearly', () => {
    expect(fillStopPositions([null, null, null])).toEqual([0, 0.5, 1])
    expect(fillStopPositions([null, null, null, null])).toEqual([0, 1 / 3, 2 / 3, 1])
  })

  it('respects explicit positions', () => {
    expect(fillStopPositions([0, 0.5, 1])).toEqual([0, 0.5, 1])
  })

  it('enforces monotonic non-decreasing', () => {
    expect(fillStopPositions([0, 0.6, 0.4, 1])).toEqual([0, 0.6, 0.6, 1])
  })
})

describe('parseLinearGradient', () => {
  it('parses default angle (to bottom = 180deg)', () => {
    const g = parseLinearGradient('linear-gradient(rgb(0, 0, 0), rgb(255, 255, 255))')
    expect(g).not.toBeNull()
    expect(g!.angle).toBe(180)
    expect(g!.stops).toHaveLength(2)
    expect(g!.stops[0]).toEqual({ position: 0, color: { r: 0, g: 0, b: 0, a: 1 } })
    expect(g!.stops[1].position).toBe(1)
  })

  it('parses explicit angle in degrees', () => {
    const g = parseLinearGradient('linear-gradient(45deg, rgb(0, 0, 0), rgb(255, 255, 255))')
    expect(g!.angle).toBe(45)
  })

  it('normalises negative angle to [0, 360)', () => {
    const g = parseLinearGradient('linear-gradient(-90deg, rgb(0, 0, 0), rgb(255, 255, 255))')
    expect(g!.angle).toBe(270)
  })

  it('maps "to top" / "to right" / "to bottom" / "to left"', () => {
    expect(parseLinearGradient('linear-gradient(to top, rgb(0, 0, 0), rgb(255, 255, 255))')!.angle).toBe(0)
    expect(parseLinearGradient('linear-gradient(to right, rgb(0, 0, 0), rgb(255, 255, 255))')!.angle).toBe(90)
    expect(parseLinearGradient('linear-gradient(to bottom, rgb(0, 0, 0), rgb(255, 255, 255))')!.angle).toBe(180)
    expect(parseLinearGradient('linear-gradient(to left, rgb(0, 0, 0), rgb(255, 255, 255))')!.angle).toBe(270)
  })

  it('maps corner directions to 45/135/225/315', () => {
    expect(parseLinearGradient('linear-gradient(to top right, rgb(0, 0, 0), rgb(255, 255, 255))')!.angle).toBe(45)
    expect(parseLinearGradient('linear-gradient(to bottom right, rgb(0, 0, 0), rgb(255, 255, 255))')!.angle).toBe(135)
    expect(parseLinearGradient('linear-gradient(to bottom left, rgb(0, 0, 0), rgb(255, 255, 255))')!.angle).toBe(225)
    expect(parseLinearGradient('linear-gradient(to top left, rgb(0, 0, 0), rgb(255, 255, 255))')!.angle).toBe(315)
  })

  it('parses explicit stop positions', () => {
    const g = parseLinearGradient('linear-gradient(rgb(0, 0, 0) 0%, rgb(128, 0, 0) 30%, rgb(255, 255, 255) 100%)')
    expect(g!.stops.map((s) => s.position)).toEqual([0, 0.3, 1])
  })

  it('expands double-position syntax', () => {
    const g = parseLinearGradient('linear-gradient(rgb(0, 0, 0) 0% 25%, rgb(255, 255, 255) 75% 100%)')
    expect(g!.stops).toHaveLength(4)
    expect(g!.stops.map((s) => s.position)).toEqual([0, 0.25, 0.75, 1])
  })

  it('supports rgba alpha in stops', () => {
    const g = parseLinearGradient('linear-gradient(rgba(255, 0, 0, 0.5), rgb(0, 0, 0))')
    expect(g!.stops[0].color.a).toBe(0.5)
  })

  it('returns null for unsupported gradient types', () => {
    expect(parseLinearGradient('radial-gradient(rgb(0, 0, 0), rgb(255, 255, 255))')).toBeNull()
    expect(parseLinearGradient('repeating-linear-gradient(rgb(0, 0, 0), rgb(255, 255, 255))')).toBeNull()
  })

  it('returns null for non-deg angle units (turn/rad/grad)', () => {
    expect(parseLinearGradient('linear-gradient(0.25turn, rgb(0, 0, 0), rgb(255, 255, 255))')).toBeNull()
  })

  it('returns null when fewer than two valid colour stops', () => {
    expect(parseLinearGradient('linear-gradient(rgb(0, 0, 0))')).toBeNull()
  })

  it('skips px-based stop positions (v1 unsupported)', () => {
    // The position parser only accepts `%`; a px stop returns null and the whole gradient bails.
    expect(parseLinearGradient('linear-gradient(rgb(0, 0, 0) 50px, rgb(255, 255, 255))')).toBeNull()
  })

  it('is deterministic for identical input', () => {
    const css = 'linear-gradient(45deg, rgb(0, 0, 0) 0%, rgb(255, 255, 255) 100%)'
    expect(JSON.stringify(parseLinearGradient(css))).toBe(JSON.stringify(parseLinearGradient(css)))
  })
})

describe('parseRadialGradient', () => {
  it('parses simple stop-list form', () => {
    const g = parseRadialGradient('radial-gradient(rgb(0, 0, 0), rgb(255, 255, 255))')
    expect(g).not.toBeNull()
    expect(g!.kind).toBe('radial')
    expect(g!.stops).toHaveLength(2)
    expect(g!.stops[0].position).toBe(0)
    expect(g!.stops[1].position).toBe(1)
  })

  it('strips and ignores shape / size / position prefix', () => {
    const g = parseRadialGradient('radial-gradient(circle at center, rgb(0, 0, 0), rgb(255, 255, 255))')
    expect(g).not.toBeNull()
    expect(g!.stops).toHaveLength(2)
  })

  it('parses explicit stop positions', () => {
    const g = parseRadialGradient('radial-gradient(rgb(0, 0, 0) 0%, rgb(128, 0, 0) 40%, rgb(255, 255, 255) 100%)')
    expect(g!.stops.map((s) => s.position)).toEqual([0, 0.4, 1])
  })

  it('returns null for non-radial gradient', () => {
    expect(parseRadialGradient('linear-gradient(rgb(0, 0, 0), rgb(255, 255, 255))')).toBeNull()
  })

  it('returns null when fewer than two valid colour stops', () => {
    expect(parseRadialGradient('radial-gradient(rgb(0, 0, 0))')).toBeNull()
  })

  it('is deterministic for identical input', () => {
    const css = 'radial-gradient(circle, rgb(0, 0, 0), rgb(255, 255, 255))'
    expect(JSON.stringify(parseRadialGradient(css))).toBe(JSON.stringify(parseRadialGradient(css)))
  })
})

describe('radialGradientTransform', () => {
  it('returns identity-like 2x3 matrix', () => {
    expect(radialGradientTransform()).toEqual([
      [1, 0, 0],
      [0, 1, 0],
    ])
  })
})

describe('gradientTransformFromAngle', () => {
  it('returns a 2x3 matrix shape', () => {
    const m = gradientTransformFromAngle(0)
    expect(m).toHaveLength(2)
    expect(m[0]).toHaveLength(3)
    expect(m[1]).toHaveLength(3)
  })

  it('rounds matrix entries to 6 decimal places (deterministic output)', () => {
    const m = gradientTransformFromAngle(45)
    for (const row of m) {
      for (const v of row) {
        const rounded = Math.round(v * 1e6) / 1e6
        expect(v).toBe(rounded)
      }
    }
  })

  it('produces different matrices for different angles', () => {
    const m0 = JSON.stringify(gradientTransformFromAngle(0))
    const m90 = JSON.stringify(gradientTransformFromAngle(90))
    const m180 = JSON.stringify(gradientTransformFromAngle(180))
    expect(m0).not.toBe(m90)
    expect(m0).not.toBe(m180)
    expect(m90).not.toBe(m180)
  })
})
