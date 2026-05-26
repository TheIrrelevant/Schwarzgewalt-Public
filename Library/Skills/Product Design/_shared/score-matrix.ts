/**
 * @file Product score matrix loader — typed access to per-template per-product scores
 * @module library/skills/product-design/_shared/score-matrix
 * @category library
 * @depends Library/Skills/Product Design/Web Site/template-scores.json
 */

import rawMatrix from '../Web Site/template-scores.json'

export const PRODUCT_CATEGORIES = [
  'portfolio',
  'saas',
  'ecommerce',
  'blog',
  'landing',
  'corporate',
  'agency',
] as const

export type ProductCategoryKey = (typeof PRODUCT_CATEGORIES)[number]

export interface ProductScore {
  readonly aesthetic: number
  readonly fit: number
  readonly usage: number
  readonly overall: number
  readonly rationale?: string
}

export interface ScoreMatrixEntry {
  readonly variantKey: string
  readonly intent: string
  readonly scores: Readonly<Record<ProductCategoryKey, ProductScore>>
}

export type ScoreMatrix = ReadonlyMap<string, ScoreMatrixEntry>

interface RawRecord {
  readonly key: string
  readonly intent: string
  readonly productScores: Record<string, ProductScore>
}

interface RawMatrix {
  readonly records: readonly RawRecord[]
}

function isProductCategoryKey(value: string): value is ProductCategoryKey {
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value)
}

function buildEntry(record: RawRecord): ScoreMatrixEntry {
  const scores: Partial<Record<ProductCategoryKey, ProductScore>> = {}
  for (const [key, value] of Object.entries(record.productScores)) {
    if (isProductCategoryKey(key)) {
      scores[key] = value
    }
  }
  return Object.freeze({
    variantKey: record.key,
    intent: record.intent,
    scores: Object.freeze(scores) as Readonly<Record<ProductCategoryKey, ProductScore>>,
  })
}

let cachedMatrix: ScoreMatrix | null = null

export function loadScoreMatrix(): ScoreMatrix {
  if (cachedMatrix !== null) return cachedMatrix
  const data = rawMatrix as unknown as RawMatrix
  const map = new Map<string, ScoreMatrixEntry>()
  for (const record of data.records) {
    map.set(record.key, buildEntry(record))
  }
  cachedMatrix = map
  return map
}

export function getProductScore(
  matrix: ScoreMatrix,
  variantKey: string,
  productCategory: ProductCategoryKey,
): ProductScore | null {
  const entry = matrix.get(variantKey)
  if (entry === undefined) return null
  return entry.scores[productCategory] ?? null
}
