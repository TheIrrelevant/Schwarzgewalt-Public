/**
 * @file Score-based ranking for skill rhythm template selection
 * @module library/skills/product-design/_shared/score-rank
 * @category library
 * @depends Library/Skills/Product Design/_shared/score-matrix.ts
 * @depends Library/Skills/Product Design/_shared/tag-query.ts
 */

import type { CandidateEntry } from './tag-query'
import {
  getProductScore,
  type ProductCategoryKey,
  type ProductScore,
  type ScoreMatrix,
} from './score-matrix'

type PoolEntry = CandidateEntry | string

function entryKey(entry: PoolEntry): string {
  return typeof entry === 'string' ? entry : entry.variantKey
}

function entryCategory(entry: PoolEntry): string {
  return typeof entry === 'string' ? '' : entry.categoryKey
}

export interface ScoreThresholds {
  readonly minFit: number
  readonly minUsage: number
  readonly minAesthetic: number
  readonly topN: number
}

export const DEFAULT_THRESHOLDS: ScoreThresholds = Object.freeze({
  minFit: 70,
  minUsage: 65,
  minAesthetic: 0,
  topN: 5,
})

export interface RankedCandidate extends CandidateEntry {
  readonly score: ProductScore
}

export function rankByProduct(
  pool: readonly PoolEntry[],
  productCategory: ProductCategoryKey,
  matrix: ScoreMatrix,
  thresholds: ScoreThresholds = DEFAULT_THRESHOLDS,
): readonly RankedCandidate[] {
  const ranked: RankedCandidate[] = []
  for (const candidate of pool) {
    const variantKey = entryKey(candidate)
    const score = getProductScore(matrix, variantKey, productCategory)
    if (score === null) continue
    if (score.fit < thresholds.minFit) continue
    if (score.usage < thresholds.minUsage) continue
    if (score.aesthetic < thresholds.minAesthetic) continue
    ranked.push({ variantKey, categoryKey: entryCategory(candidate), score })
  }

  return Object.freeze(
    ranked.sort((a, b) => {
      if (b.score.overall !== a.score.overall) {
        return b.score.overall - a.score.overall
      }
      return b.score.aesthetic - a.score.aesthetic
    }),
  )
}

export function trimToTopN(
  ranked: readonly RankedCandidate[],
  n: number,
): readonly RankedCandidate[] {
  if (n <= 0) return []
  if (ranked.length <= n) return ranked
  return Object.freeze(ranked.slice(0, n))
}
