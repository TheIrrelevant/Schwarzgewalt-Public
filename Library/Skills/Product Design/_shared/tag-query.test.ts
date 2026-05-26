/**
 * @file Tag filter resolution tests
 * @module library/skills/product-design/_shared/tag-query.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import {
  matchesFilter,
  queryCandidates,
  pickRandom,
  makeSeededRng,
  type CandidateEntry,
} from './tag-query'
import type { TemplateTag } from './manifest-schema'

const TAGS: Readonly<Record<string, TemplateTag>> = {
  'header-01': { tone: 'light', alignment: 'centered', columns: 1, has: [{ component: 'logo' }] },
  'header-02': { tone: 'dark', alignment: 'split', columns: 2, has: [{ component: 'logo' }, { component: 'nav' }] },
  'header-03': { tone: 'light', alignment: 'split', columns: 3, has: [{ component: 'button' }, { component: 'nav' }] },
  'features-01': { tone: 'light', alignment: 'centered', columns: 3, has: [{ component: 'icon' }, { component: 'heading' }] },
  'features-02': { tone: 'light', alignment: 'centered', columns: 4, has: [{ component: 'card' }] },
  'footer-01': { tone: 'dark', alignment: 'left', columns: 4, has: [{ component: 'logo' }, { component: 'link' }] },
}

const CANDIDATES: readonly CandidateEntry[] = [
  { variantKey: 'header-01', categoryKey: 'header' },
  { variantKey: 'header-02', categoryKey: 'header' },
  { variantKey: 'header-03', categoryKey: 'header' },
  { variantKey: 'features-01', categoryKey: 'features' },
  { variantKey: 'features-02', categoryKey: 'features' },
  { variantKey: 'footer-01', categoryKey: 'footer' },
]

describe('matchesFilter', () => {
  it('returns true when filter is empty', () => {
    expect(matchesFilter(TAGS['header-01'], {})).toBe(true)
  })

  it('matches single tone value', () => {
    expect(matchesFilter(TAGS['header-01'], { tone: 'light' })).toBe(true)
    expect(matchesFilter(TAGS['header-02'], { tone: 'light' })).toBe(false)
  })

  it('matches tone array (any-of)', () => {
    expect(matchesFilter(TAGS['header-01'], { tone: ['light', 'dark'] })).toBe(true)
    expect(matchesFilter(TAGS['header-02'], { tone: ['light', 'dark'] })).toBe(true)
  })

  it('matches alignment array', () => {
    expect(matchesFilter(TAGS['header-02'], { alignment: ['split', 'centered'] })).toBe(true)
    expect(matchesFilter(TAGS['header-01'], { alignment: ['split', 'left'] })).toBe(false)
  })

  it('matches columns single value', () => {
    expect(matchesFilter(TAGS['features-02'], { columns: 4 })).toBe(true)
    expect(matchesFilter(TAGS['features-01'], { columns: 4 })).toBe(false)
  })

  it('matches columns array', () => {
    expect(matchesFilter(TAGS['features-01'], { columns: [3, 4] })).toBe(true)
    expect(matchesFilter(TAGS['features-02'], { columns: [3, 4] })).toBe(true)
    expect(matchesFilter(TAGS['header-01'], { columns: [3, 4] })).toBe(false)
  })

  it('requires every component listed in has filter', () => {
    expect(matchesFilter(TAGS['header-02'], { has: ['logo', 'nav'] })).toBe(true)
    expect(matchesFilter(TAGS['header-01'], { has: ['logo', 'nav'] })).toBe(false)
    expect(matchesFilter(TAGS['header-01'], { has: ['logo'] })).toBe(true)
  })

  it('combines multiple axes (AND)', () => {
    expect(matchesFilter(TAGS['header-03'], { tone: 'light', alignment: 'split', has: ['nav'] })).toBe(true)
    expect(matchesFilter(TAGS['header-03'], { tone: 'dark', alignment: 'split' })).toBe(false)
  })

  it('returns false when actual tag axis is undefined but filter requires it', () => {
    const sparse: TemplateTag = { tone: 'light' }
    expect(matchesFilter(sparse, { columns: 3 })).toBe(false)
  })
})

describe('queryCandidates', () => {
  it('returns all category candidates when filter is undefined', () => {
    const result = queryCandidates(CANDIDATES, 'header', undefined, TAGS)
    expect(result).toEqual(['header-01', 'header-02', 'header-03'])
  })

  it('filters within the requested category only', () => {
    const result = queryCandidates(CANDIDATES, 'header', { tone: 'light' }, TAGS)
    expect(result).toEqual(['header-01', 'header-03'])
  })

  it('returns empty array when no candidates match', () => {
    const result = queryCandidates(CANDIDATES, 'header', { tone: 'light', columns: 99 as 1 }, TAGS)
    expect(result).toEqual([])
  })

  it('skips candidates whose tags are missing from the map', () => {
    const orphanCandidate: CandidateEntry = { variantKey: 'header-99', categoryKey: 'header' }
    const result = queryCandidates([...CANDIDATES, orphanCandidate], 'header', { tone: 'light' }, TAGS)
    expect(result).not.toContain('header-99')
  })
})

describe('pickRandom', () => {
  it('returns null when pool is empty', () => {
    const rng = makeSeededRng('seed')
    expect(pickRandom([], rng, new Set())).toBeNull()
  })

  it('returns null when all items are excluded', () => {
    const rng = makeSeededRng('seed')
    expect(pickRandom(['a', 'b'], rng, new Set(['a', 'b']))).toBeNull()
  })

  it('respects exclusion set', () => {
    const rng = makeSeededRng('seed')
    const result = pickRandom(['a', 'b', 'c'], rng, new Set(['a', 'b']))
    expect(result?.variantKey).toBe('c')
  })

  it('reports pool size', () => {
    const rng = makeSeededRng('seed')
    const result = pickRandom(['a', 'b', 'c'], rng, new Set())
    expect(result?.fromPool).toBe(3)
  })
})

describe('makeSeededRng', () => {
  it('produces deterministic sequence for same seed', () => {
    const a = makeSeededRng('hello')
    const b = makeSeededRng('hello')
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  it('produces different sequence for different seed', () => {
    const a = makeSeededRng('hello')
    const b = makeSeededRng('world')
    expect(a()).not.toEqual(b())
  })

  it('returns values in [0,1)', () => {
    const rng = makeSeededRng('seed')
    for (let i = 0; i < 100; i += 1) {
      const v = rng()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('same seed picks same variant from same pool', () => {
    const rngA = makeSeededRng('Kraftreich Studio:portfolio:0')
    const rngB = makeSeededRng('Kraftreich Studio:portfolio:0')
    const pool = ['header-01', 'header-02', 'header-03']
    expect(pickRandom(pool, rngA, new Set())?.variantKey).toBe(
      pickRandom(pool, rngB, new Set())?.variantKey,
    )
  })
})
