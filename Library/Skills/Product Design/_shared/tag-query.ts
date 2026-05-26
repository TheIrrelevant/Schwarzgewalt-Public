/**
 * @file Tag filter for skill role-to-template resolution
 * @module library/skills/product-design/_shared/tag-query
 * @category library
 * @depends Library/skills/Product Design/_shared/manifest-schema.ts
 * @depends Library/Product Design/index.json
 */

import type { RoleTagFilter, TemplateTag } from './manifest-schema'

export interface CandidateEntry {
  readonly variantKey: string
  readonly categoryKey: string
}

function arrify<T>(value: T | readonly T[] | undefined): readonly T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? (value as readonly T[]) : [value as T]
}

export function matchesFilter(tag: TemplateTag, filter: RoleTagFilter): boolean {
  const expectedTone = arrify(filter.tone)
  if (expectedTone.length > 0 && (tag.tone === undefined || !expectedTone.includes(tag.tone))) {
    return false
  }

  const expectedAlignment = arrify(filter.alignment)
  if (expectedAlignment.length > 0 && (tag.alignment === undefined || !expectedAlignment.includes(tag.alignment))) {
    return false
  }

  const expectedColumns = arrify(filter.columns)
  if (expectedColumns.length > 0 && (tag.columns === undefined || !expectedColumns.includes(tag.columns))) {
    return false
  }

  const expectedHas = filter.has ?? []
  if (expectedHas.length > 0) {
    const present = (tag.has ?? []).map((h) => h.component)
    for (const required of expectedHas) {
      if (!present.includes(required)) return false
    }
  }

  return true
}

export function queryCandidates(
  candidates: readonly CandidateEntry[],
  category: string,
  filter: RoleTagFilter | undefined,
  tagsByVariant: Readonly<Record<string, TemplateTag>>,
): readonly string[] {
  const inCategory = candidates.filter((c) => c.categoryKey === category)
  if (filter === undefined) {
    return Object.freeze(inCategory.map((c) => c.variantKey))
  }
  const matching = inCategory.filter((c) => {
    const tag = tagsByVariant[c.variantKey]
    if (tag === undefined) return false
    return matchesFilter(tag, filter)
  })
  return Object.freeze(matching.map((c) => c.variantKey))
}

export interface PickResult {
  readonly variantKey: string
  readonly index: number
  readonly fromPool: number
}

export function pickRandom(
  pool: readonly string[],
  rng: () => number,
  excluded: ReadonlySet<string>,
): PickResult | null {
  const available = pool.filter((v) => !excluded.has(v))
  if (available.length === 0) return null
  const index = Math.floor(rng() * available.length)
  return { variantKey: available[index], index, fromPool: pool.length }
}

export function makeSeededRng(seedString: string): () => number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < seedString.length; i += 1) {
    h ^= seedString.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
