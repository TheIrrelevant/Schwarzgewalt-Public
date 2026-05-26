/**
 * @file End-to-end smoke test — actual SKILL.md + actual index.json
 * @module library/skills/product-design/_shared/smoke.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  parseSubskillManifest,
  parseParentGateManifest,
  resolveRhythm,
  evaluateStructureGate,
  type ExecutorSnapshot,
} from './executor'
import type { CandidateEntry } from './tag-query'
import type { TemplateTag } from './manifest-schema'

const REPO_ROOT = resolve(__dirname, '..', '..', '..', '..')

interface IndexJson {
  readonly templateTags: Readonly<Record<string, TemplateTag>>
  readonly categoryOrder: Readonly<Record<string, readonly string[]>>
}

function loadIndexJson(): IndexJson {
  const path = resolve(REPO_ROOT, 'Library', 'Product Design', 'index.json')
  const raw = readFileSync(path, 'utf-8')
  return JSON.parse(raw) as IndexJson
}

function buildCandidates(tags: Readonly<Record<string, TemplateTag>>): readonly CandidateEntry[] {
  const out: CandidateEntry[] = []
  for (const variantKey of Object.keys(tags)) {
    const match = variantKey.match(/^(.+)-(\d+)$/)
    if (match === null) continue
    out.push({ variantKey, categoryKey: match[1] })
  }
  return out
}

function readSkillFile(...segments: string[]): string {
  return readFileSync(resolve(REPO_ROOT, 'Library', 'skills', 'Product Design', ...segments), 'utf-8')
}

const KRAFTREICH_SNAPSHOT: ExecutorSnapshot = {
  productType: 'web',
  productCategory: 'portfolio',
  productName: 'Kraftreich Studio',
  inputs: { include_about_bio: true, include_journal: false },
}

describe('Web Site / portfolio — end-to-end smoke', () => {
  const index = loadIndexJson()
  const candidates = buildCandidates(index.templateTags)
  const portfolioRaw = readSkillFile('Web Site', 'portfolio', 'SKILL.md')
  const gateRaw = readSkillFile('Web Site', 'SKILL.md')

  it('parses the portfolio subskill manifest', () => {
    const m = parseSubskillManifest(portfolioRaw)
    expect(m.name).toBe('portfolio')
    expect(m.product_type).toBe('web')
    expect(m.rhythm.length).toBeGreaterThanOrEqual(5)
  })

  it('parses the Web Site parent gate manifest', () => {
    const g = parseParentGateManifest(gateRaw)
    expect(g.type).toBe('gate')
    expect(g.checks.structure?.length ?? 0).toBeGreaterThan(0)
  })

  it('resolves every required role against the live Library index', () => {
    const m = parseSubskillManifest(portfolioRaw)
    const resolved = resolveRhythm(m, KRAFTREICH_SNAPSHOT, candidates, index.templateTags)

    const failures = resolved.filter((r) => !r.skipped && r.variantKey === null)
    if (failures.length > 0) {
      const detail = failures
        .map((f) => `  ${f.role} (category=${f.category}): ${f.skipReason ?? 'unknown'}`)
        .join('\n')
      throw new Error(`Unresolved roles in portfolio rhythm:\n${detail}`)
    }
  })

  it('every resolved role references a category that exists in the live index', () => {
    const m = parseSubskillManifest(portfolioRaw)
    const knownCategories = new Set(candidates.map((c) => c.categoryKey))
    for (const role of m.rhythm) {
      expect(knownCategories.has(role.category), `category "${role.category}" missing from Library`).toBe(true)
    }
  })

  it('passes the parent structure gate when defaults are used', () => {
    const subskill = parseSubskillManifest(portfolioRaw)
    const gate = parseParentGateManifest(gateRaw)
    const resolved = resolveRhythm(subskill, KRAFTREICH_SNAPSHOT, candidates, index.templateTags)
    const result = evaluateStructureGate(gate, resolved)
    if (!result.ok) {
      throw new Error(
        `Parent gate violations:\n${result.violations.map((v) => `  [${v.checkSet}] ${v.rule}: ${v.detail}`).join('\n')}`,
      )
    }
    expect(result.ok).toBe(true)
  })

  it('avoids picking the same template for hero and about-bio (both pull from contents)', () => {
    const subskill = parseSubskillManifest(portfolioRaw)
    const resolved = resolveRhythm(subskill, KRAFTREICH_SNAPSHOT, candidates, index.templateTags)
    const hero = resolved.find((r) => r.role === 'hero')
    const aboutBio = resolved.find((r) => r.role === 'about-bio')
    expect(hero?.variantKey).not.toBeNull()
    expect(aboutBio?.variantKey).not.toBeNull()
    expect(hero?.variantKey).not.toEqual(aboutBio?.variantKey)
  })

  it('produces deterministic resolution for the same productName', () => {
    const subskill = parseSubskillManifest(portfolioRaw)
    const a = resolveRhythm(subskill, KRAFTREICH_SNAPSHOT, candidates, index.templateTags)
    const b = resolveRhythm(subskill, KRAFTREICH_SNAPSHOT, candidates, index.templateTags)
    expect(a.map((r) => r.variantKey)).toEqual(b.map((r) => r.variantKey))
  })

  it('skips journal when include_journal=false', () => {
    const subskill = parseSubskillManifest(portfolioRaw)
    const resolved = resolveRhythm(subskill, KRAFTREICH_SNAPSHOT, candidates, index.templateTags)
    const journal = resolved.find((r) => r.role === 'journal')
    expect(journal?.skipped).toBe(true)
  })

  it('includes journal when include_journal=true', () => {
    const subskill = parseSubskillManifest(portfolioRaw)
    const enabledSnapshot: ExecutorSnapshot = {
      ...KRAFTREICH_SNAPSHOT,
      inputs: { ...KRAFTREICH_SNAPSHOT.inputs, include_journal: true },
    }
    const resolved = resolveRhythm(subskill, enabledSnapshot, candidates, index.templateTags)
    const journal = resolved.find((r) => r.role === 'journal')
    expect(journal?.skipped).toBe(false)
    expect(journal?.variantKey).not.toBeNull()
  })
})

const WEB_SUBSKILLS = ['portfolio', 'saas', 'landing', 'blog', 'ecommerce', 'corporate', 'agency'] as const

describe('Web Site / every subskill resolves end-to-end', () => {
  const index = loadIndexJson()
  const candidates = buildCandidates(index.templateTags)

  for (const productCategory of WEB_SUBSKILLS) {
    it(`${productCategory}: every required role resolves with all optionals enabled`, () => {
      const raw = readSkillFile('Web Site', productCategory, 'SKILL.md')
      const manifest = parseSubskillManifest(raw)

      const allOptionalsTrue: Record<string, boolean> = {}
      for (const role of manifest.rhythm) {
        if (role.optional !== undefined) {
          allOptionalsTrue[role.optional] = true
        }
      }

      const snapshot: ExecutorSnapshot = {
        productType: 'web',
        productCategory,
        productName: 'Smoke Studio',
        inputs: allOptionalsTrue,
      }

      const resolved = resolveRhythm(manifest, snapshot, candidates, index.templateTags)
      const failures = resolved.filter((r) => !r.skipped && r.variantKey === null)
      if (failures.length > 0) {
        const detail = failures
          .map((f) => `  ${f.role} (category=${f.category}): ${f.skipReason ?? 'unknown'}`)
          .join('\n')
        throw new Error(`Unresolved roles in ${productCategory}:\n${detail}`)
      }
    })

    it(`${productCategory}: every role.category exists in the live index`, () => {
      const raw = readSkillFile('Web Site', productCategory, 'SKILL.md')
      const manifest = parseSubskillManifest(raw)
      const knownCategories = new Set(candidates.map((c) => c.categoryKey))
      for (const role of manifest.rhythm) {
        expect(knownCategories.has(role.category), `${productCategory}: category "${role.category}" missing from Library`).toBe(true)
      }
    })
  }
})
