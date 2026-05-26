/**
 * @file Score-based pool ranking tests
 * @module library/skills/product-design/_shared/score-rank.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import {
  rankByProduct,
  trimToTopN,
  DEFAULT_THRESHOLDS,
  type ScoreThresholds,
} from './score-rank'
import type { CandidateEntry } from './tag-query'
import type { ScoreMatrix, ScoreMatrixEntry, ProductScore } from './score-matrix'

function score(
  aesthetic: number,
  fit: number,
  usage: number,
  overall: number,
): ProductScore {
  return { aesthetic, fit, usage, overall }
}

function entry(
  variantKey: string,
  intent: string,
  portfolio: ProductScore,
): ScoreMatrixEntry {
  return Object.freeze({
    variantKey,
    intent,
    scores: Object.freeze({
      portfolio,
      saas: score(0, 0, 0, 0),
      ecommerce: score(0, 0, 0, 0),
      blog: score(0, 0, 0, 0),
      landing: score(0, 0, 0, 0),
      corporate: score(0, 0, 0, 0),
      agency: score(0, 0, 0, 0),
    }),
  })
}

function buildMatrix(entries: ScoreMatrixEntry[]): ScoreMatrix {
  const m = new Map<string, ScoreMatrixEntry>()
  for (const e of entries) m.set(e.variantKey, e)
  return m
}

const POOL: CandidateEntry[] = [
  { variantKey: 'gallery-06', categoryKey: 'Gallery' },
  { variantKey: 'gallery-01', categoryKey: 'Gallery' },
  { variantKey: 'cart-01', categoryKey: 'Cart' },
  { variantKey: 'contents-01', categoryKey: 'Contents' },
  { variantKey: 'contents-27', categoryKey: 'Contents' },
]

const MATRIX = buildMatrix([
  entry('gallery-06', 'visual-work-grid', score(88, 94, 100, 94)),
  entry('gallery-01', 'visual-work-grid', score(82, 94, 92, 89)),
  entry('cart-01', 'cart-overlay', score(86, 20, 8, 38)),
  entry('contents-01', 'content-primer', score(62, 78, 84, 75)),
  entry('contents-27', 'image-cta-hero', score(87, 88, 95, 90)),
])

describe('DEFAULT_THRESHOLDS', () => {
  it('matches Report 3 Sec.4 defaults', () => {
    expect(DEFAULT_THRESHOLDS).toEqual({
      minFit: 70,
      minUsage: 65,
      minAesthetic: 0,
      topN: 5,
    })
  })
})

describe('rankByProduct', () => {
  it('drops candidates below fit threshold (default 70)', () => {
    const ranked = rankByProduct(POOL, 'portfolio', MATRIX)
    expect(ranked.find((r) => r.variantKey === 'cart-01')).toBeUndefined()
  })

  it('drops candidates with no score entry', () => {
    const orphan: CandidateEntry[] = [{ variantKey: 'unknown-99', categoryKey: 'Mystery' }]
    const ranked = rankByProduct(orphan, 'portfolio', MATRIX)
    expect(ranked).toHaveLength(0)
  })

  it('sorts surviving candidates by overall descending', () => {
    const ranked = rankByProduct(POOL, 'portfolio', MATRIX)
    const keys = ranked.map((r) => r.variantKey)
    expect(keys).toEqual(['gallery-06', 'contents-27', 'gallery-01', 'contents-01'])
  })

  it('respects custom minAesthetic threshold', () => {
    const thresholds: ScoreThresholds = { ...DEFAULT_THRESHOLDS, minAesthetic: 80 }
    const ranked = rankByProduct(POOL, 'portfolio', MATRIX, thresholds)
    const keys = ranked.map((r) => r.variantKey)
    expect(keys).not.toContain('contents-01') // aesthetic 62
    expect(keys).toEqual(['gallery-06', 'contents-27', 'gallery-01'])
  })

  it('uses tiebreaker on aesthetic when overall ties', () => {
    const tied: CandidateEntry[] = [
      { variantKey: 'a', categoryKey: 'X' },
      { variantKey: 'b', categoryKey: 'X' },
    ]
    const tiedMatrix = buildMatrix([
      entry('a', 'x', score(80, 90, 90, 87)),
      entry('b', 'x', score(90, 90, 90, 87)),
    ])
    const ranked = rankByProduct(tied, 'portfolio', tiedMatrix)
    expect(ranked.map((r) => r.variantKey)).toEqual(['b', 'a'])
  })
})

describe('trimToTopN', () => {
  it('returns input unchanged when length ≤ N', () => {
    const ranked = rankByProduct(POOL, 'portfolio', MATRIX)
    expect(trimToTopN(ranked, 10)).toHaveLength(ranked.length)
  })

  it('keeps only the top-N', () => {
    const ranked = rankByProduct(POOL, 'portfolio', MATRIX)
    const top2 = trimToTopN(ranked, 2)
    expect(top2.map((r) => r.variantKey)).toEqual(['gallery-06', 'contents-27'])
  })

  it('handles N = 0 by returning empty', () => {
    const ranked = rankByProduct(POOL, 'portfolio', MATRIX)
    expect(trimToTopN(ranked, 0)).toHaveLength(0)
  })
})
