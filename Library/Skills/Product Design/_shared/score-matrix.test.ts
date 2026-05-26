/**
 * @file Score matrix loader tests
 * @module library/skills/product-design/_shared/score-matrix.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import {
  loadScoreMatrix,
  getProductScore,
  PRODUCT_CATEGORIES,
  type ProductCategoryKey,
} from './score-matrix'

describe('loadScoreMatrix', () => {
  it('loads all 206 records from JSON', () => {
    const matrix = loadScoreMatrix()
    expect(matrix.size).toBe(206)
  })

  it('exposes the 7 supported product categories', () => {
    expect(PRODUCT_CATEGORIES).toEqual([
      'portfolio',
      'saas',
      'ecommerce',
      'blog',
      'landing',
      'corporate',
      'agency',
    ])
  })

  it('returns full ProductScores for a known variant + product', () => {
    const matrix = loadScoreMatrix()
    const entry = matrix.get('blog-01')
    expect(entry).toBeDefined()
    const portfolio = entry!.scores.portfolio
    expect(portfolio).toMatchObject({
      aesthetic: expect.any(Number),
      fit: expect.any(Number),
      usage: expect.any(Number),
      overall: expect.any(Number),
    })
  })
})

describe('getProductScore', () => {
  it('returns null for unknown variant', () => {
    const matrix = loadScoreMatrix()
    expect(getProductScore(matrix, 'does-not-exist', 'portfolio')).toBeNull()
  })

  it('returns the matching ProductScore for known variant + product', () => {
    const matrix = loadScoreMatrix()
    const score = getProductScore(matrix, 'gallery-06', 'portfolio')
    expect(score).not.toBeNull()
    expect(score!.fit).toBeGreaterThanOrEqual(70)
    expect(score!.usage).toBeGreaterThanOrEqual(65)
  })

  it('returns the matching ProductScore for cart-01 in ecommerce (high fit)', () => {
    const matrix = loadScoreMatrix()
    const score = getProductScore(matrix, 'cart-01', 'ecommerce')
    expect(score).not.toBeNull()
    expect(score!.fit).toBeGreaterThanOrEqual(95)
  })

  it('returns the matching ProductScore for cart-01 in portfolio (low fit)', () => {
    const matrix = loadScoreMatrix()
    const score = getProductScore(matrix, 'cart-01', 'portfolio')
    expect(score).not.toBeNull()
    expect(score!.fit).toBeLessThan(30)
  })
})

describe('PRODUCT_CATEGORIES type', () => {
  it('accepts a valid product category key', () => {
    const valid: ProductCategoryKey = 'portfolio'
    expect(PRODUCT_CATEGORIES).toContain(valid)
  })
})
