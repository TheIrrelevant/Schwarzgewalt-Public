/**
 * @file Skill executor tests — manifest parsing + rhythm resolution + gate
 * @module library/skills/product-design/_shared/executor.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import {
  parseSkillFile,
  parseSubskillManifest,
  parseParentGateManifest,
  resolveRhythm,
  evaluateStructureGate,
  type ExecutorSnapshot,
} from './executor'
import type { CandidateEntry } from './tag-query'
import type { TemplateTag } from './manifest-schema'

const SUBSKILL_RAW = `---
name: portfolio
product_type: web
description: Portfolio recipe
triggers: [portfolio, agency]
inputs:
  - name: include_skills_section
    type: boolean
    default: true
  - name: include_timeline
    type: boolean
    default: false
rhythm:
  - role: header
    category: header
    tags:
      tone: light
  - role: hero
    category: contents
    tags:
      alignment: split
      has: [image, button]
  - role: about-skills
    category: features
    tags:
      columns: [3, 4]
    optional: include_skills_section
  - role: about-timeline
    category: experience
    optional: include_timeline
  - role: footer
    category: footer
---

# Portfolio rhythm

Body markdown is ignored by parser.
`

const GATE_RAW = `---
name: web-site
type: gate
product_type: web
checks:
  structure:
    - all rhythm roles produced a Figma frame
  tokens:
    - all fills resolve to DS color tokens
  layout:
    - root frame width bound to grid/device/desktop
  brand:
    - accent color used at most twice
---
`

const TAGS: Readonly<Record<string, TemplateTag>> = {
  'header-01': { tone: 'light', alignment: 'centered', columns: 1, has: [{ component: 'logo' }] },
  'header-02': { tone: 'light', alignment: 'split', columns: 2, has: [{ component: 'logo' }, { component: 'nav' }] },
  'header-03': { tone: 'dark', alignment: 'split', columns: 3, has: [{ component: 'nav' }] },
  'contents-12': { tone: 'light', alignment: 'split', columns: 2, has: [{ component: 'image' }, { component: 'button' }, { component: 'heading' }] },
  'contents-14': { tone: 'light', alignment: 'split', columns: 2, has: [{ component: 'image' }, { component: 'button' }] },
  'features-01': { tone: 'light', alignment: 'centered', columns: 3, has: [{ component: 'icon' }] },
  'features-02': { tone: 'light', alignment: 'centered', columns: 4, has: [{ component: 'card' }] },
  'experience-01': { tone: 'light', alignment: 'left', columns: 1, has: [{ component: 'date' }] },
  'footer-01': { tone: 'light', alignment: 'left', columns: 4, has: [{ component: 'logo' }] },
  'footer-02': { tone: 'dark', alignment: 'left', columns: 5, has: [{ component: 'link' }] },
}

const CANDIDATES: readonly CandidateEntry[] = [
  { variantKey: 'header-01', categoryKey: 'header' },
  { variantKey: 'header-02', categoryKey: 'header' },
  { variantKey: 'header-03', categoryKey: 'header' },
  { variantKey: 'contents-12', categoryKey: 'contents' },
  { variantKey: 'contents-14', categoryKey: 'contents' },
  { variantKey: 'features-01', categoryKey: 'features' },
  { variantKey: 'features-02', categoryKey: 'features' },
  { variantKey: 'experience-01', categoryKey: 'experience' },
  { variantKey: 'footer-01', categoryKey: 'footer' },
  { variantKey: 'footer-02', categoryKey: 'footer' },
]

const SNAPSHOT: ExecutorSnapshot = {
  productType: 'web',
  productCategory: 'portfolio',
  productName: 'Kraftreich Studio',
  inputs: { include_skills_section: true, include_timeline: false },
}

describe('parseSkillFile', () => {
  it('extracts frontmatter and body', () => {
    const { frontmatter, body } = parseSkillFile(SUBSKILL_RAW)
    expect(typeof frontmatter).toBe('object')
    expect(body).toContain('Portfolio rhythm')
  })

  it('throws when no frontmatter delimiter present', () => {
    expect(() => parseSkillFile('# Just a heading\n\nNo frontmatter')).toThrow(
      /missing YAML frontmatter/,
    )
  })

  it('handles file with frontmatter only (no body)', () => {
    const { body } = parseSkillFile('---\nname: x\nproduct_type: web\nrhythm:\n  - role: r\n    category: c\n---\n')
    expect(body).toBe('')
  })
})

describe('parseSubskillManifest', () => {
  it('parses a valid subskill manifest', () => {
    const m = parseSubskillManifest(SUBSKILL_RAW)
    expect(m.name).toBe('portfolio')
    expect(m.product_type).toBe('web')
    expect(m.rhythm).toHaveLength(5)
    expect(m.rhythm[0].role).toBe('header')
  })

  it('rejects manifest with empty rhythm', () => {
    const bad = `---
name: empty
product_type: web
rhythm: []
---
`
    expect(() => parseSubskillManifest(bad)).toThrow()
  })

  it('rejects manifest with unknown product_type', () => {
    const bad = `---
name: bogus
product_type: spaceship
rhythm:
  - role: r
    category: c
---
`
    expect(() => parseSubskillManifest(bad)).toThrow()
  })

  it('rejects manifest with unknown tag axis value', () => {
    const bad = `---
name: bogus
product_type: web
rhythm:
  - role: r
    category: c
    tags:
      tone: rainbow
---
`
    expect(() => parseSubskillManifest(bad)).toThrow()
  })
})

describe('parseParentGateManifest', () => {
  it('parses a valid gate manifest', () => {
    const g = parseParentGateManifest(GATE_RAW)
    expect(g.type).toBe('gate')
    expect(g.checks.structure).toHaveLength(1)
    expect(g.checks.brand).toHaveLength(1)
  })

  it('rejects manifest missing type=gate', () => {
    const bad = `---
name: x
product_type: web
checks:
  structure: [foo]
---
`
    expect(() => parseParentGateManifest(bad)).toThrow()
  })
})

describe('resolveRhythm', () => {
  it('produces one entry per rhythm role', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const result = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS)
    expect(result).toHaveLength(5)
  })

  it('skips role when optional input is false', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const result = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS)
    const timeline = result.find((r) => r.role === 'about-timeline')
    expect(timeline?.skipped).toBe(true)
    expect(timeline?.skipReason).toMatch(/optional input/)
  })

  it('includes role when optional input is true', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const result = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS)
    const skills = result.find((r) => r.role === 'about-skills')
    expect(skills?.skipped).toBe(false)
    expect(skills?.variantKey).not.toBeNull()
  })

  it('reports skipReason when no template matches the filter (and treats role as failed, not skipped)', () => {
    const noMatchSnapshot = SNAPSHOT
    const sparseTags = { 'header-01': { tone: 'dark' as const } }
    const sparseCandidates: CandidateEntry[] = [{ variantKey: 'header-01', categoryKey: 'header' }]
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const result = resolveRhythm(manifest, noMatchSnapshot, sparseCandidates, sparseTags)
    const header = result.find((r) => r.role === 'header')
    expect(header?.skipped).toBe(false)
    expect(header?.variantKey).toBeNull()
    expect(header?.skipReason).toMatch(/no templates match/)
  })

  it('produces deterministic picks for same productName', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const a = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS)
    const b = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS)
    expect(a.map((r) => r.variantKey)).toEqual(b.map((r) => r.variantKey))
  })

  it('produces different picks for different productName', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const a = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS)
    const b = resolveRhythm(
      manifest,
      { ...SNAPSHOT, productName: 'Different Studio' },
      CANDIDATES,
      TAGS,
    )
    const aKeys = a.map((r) => r.variantKey).join(',')
    const bKeys = b.map((r) => r.variantKey).join(',')
    expect(aKeys).not.toBe(bKeys)
  })

  it('avoids picking the same template twice when avoidDuplicates is true', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const result = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS, { avoidDuplicates: true })
    const picks = result.filter((r) => r.variantKey !== null).map((r) => r.variantKey!)
    expect(new Set(picks).size).toBe(picks.length)
  })

  it('respects explicit seed override', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const a = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS, { seed: 'abc' })
    const b = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS, { seed: 'abc' })
    const c = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS, { seed: 'xyz' })
    expect(a.map((r) => r.variantKey)).toEqual(b.map((r) => r.variantKey))
    expect(a.map((r) => r.variantKey)).not.toEqual(c.map((r) => r.variantKey))
  })
})

describe('evaluateStructureGate', () => {
  it('returns ok=true when all required roles produced a variant', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const gate = parseParentGateManifest(GATE_RAW)
    const resolved = resolveRhythm(manifest, SNAPSHOT, CANDIDATES, TAGS)
    const result = evaluateStructureGate(gate, resolved)
    expect(result.ok).toBe(true)
    expect(result.violations).toHaveLength(0)
  })

  it('reports a violation when a required role failed to resolve', () => {
    const manifest = parseSubskillManifest(SUBSKILL_RAW)
    const gate = parseParentGateManifest(GATE_RAW)
    const sparseCandidates: CandidateEntry[] = [
      { variantKey: 'header-02', categoryKey: 'header' },
      { variantKey: 'footer-01', categoryKey: 'footer' },
    ]
    const sparseTags: Record<string, TemplateTag> = {
      'header-02': TAGS['header-02'],
      'footer-01': TAGS['footer-01'],
    }
    const resolved = resolveRhythm(manifest, SNAPSHOT, sparseCandidates, sparseTags)
    const result = evaluateStructureGate(gate, resolved)
    expect(result.ok).toBe(false)
    expect(result.violations[0].checkSet).toBe('structure')
    expect(result.violations[0].detail).toMatch(/role\(s\) failed/)
  })
})

describe('resolveRhythm with score matrix', () => {
  it('restricts pool to top-N highest-scoring templates for the product', async () => {
    const { loadScoreMatrix } = await import('./score-matrix')
    const matrix = loadScoreMatrix()

    const galleryOnly = `---
name: portfolio
product_type: web
rhythm:
  - role: featured-work
    category: gallery
    topN: 2
---
`
    const manifest = parseSubskillManifest(galleryOnly)
    const galleryCandidates: CandidateEntry[] = [
      { variantKey: 'gallery-01', categoryKey: 'gallery' },
      { variantKey: 'gallery-02', categoryKey: 'gallery' },
      { variantKey: 'gallery-03', categoryKey: 'gallery' },
      { variantKey: 'gallery-04', categoryKey: 'gallery' },
      { variantKey: 'gallery-05', categoryKey: 'gallery' },
      { variantKey: 'gallery-06', categoryKey: 'gallery' },
    ]
    const galleryTags: Record<string, TemplateTag> = Object.fromEntries(
      galleryCandidates.map((c) => [c.variantKey, { tone: 'light' as const }]),
    )

    const result = resolveRhythm(manifest, SNAPSHOT, galleryCandidates, galleryTags, {
      scoreMatrix: matrix,
    })
    const pick = result[0]
    expect(pick.skipped).toBe(false)
    // top-2 for portfolio gallery is gallery-06 (94) + gallery-03/05 (93) — pool size after trim is 2
    expect(pick.poolSize).toBe(2)
    expect(['gallery-06', 'gallery-03', 'gallery-05']).toContain(pick.variantKey)
  })

  it('filters out templates below role minAesthetic threshold', async () => {
    const { loadScoreMatrix } = await import('./score-matrix')
    const matrix = loadScoreMatrix()

    const contentsHighBar = `---
name: portfolio
product_type: web
rhythm:
  - role: hero
    category: contents
    minAesthetic: 85
    topN: 50
---
`
    const manifest = parseSubskillManifest(contentsHighBar)
    const contentsCandidates: CandidateEntry[] = [
      { variantKey: 'contents-01', categoryKey: 'contents' },
      { variantKey: 'contents-27', categoryKey: 'contents' },
    ]
    const contentsTags: Record<string, TemplateTag> = {
      'contents-01': { tone: 'light' as const },
      'contents-27': { tone: 'light' as const },
    }

    const result = resolveRhythm(manifest, SNAPSHOT, contentsCandidates, contentsTags, {
      scoreMatrix: matrix,
    })
    const pick = result[0]
    // contents-01 aesthetic 62 < 85 → dropped; only contents-27 (87) survives
    expect(pick.poolSize).toBe(1)
    expect(pick.variantKey).toBe('contents-27')
  })

  it('drops templates whose product fit is below the default 70 threshold', async () => {
    const { loadScoreMatrix } = await import('./score-matrix')
    const matrix = loadScoreMatrix()

    const cartManifest = `---
name: portfolio
product_type: web
rhythm:
  - role: hero
    category: contents
---
`
    const manifest = parseSubskillManifest(cartManifest)
    // cart-01 has fit 20 / usage 8 in portfolio → must be dropped even though tag matches
    const mixed: CandidateEntry[] = [
      { variantKey: 'cart-01', categoryKey: 'contents' },
      { variantKey: 'contents-27', categoryKey: 'contents' },
    ]
    const mixedTags: Record<string, TemplateTag> = {
      'cart-01': { tone: 'light' as const },
      'contents-27': { tone: 'light' as const },
    }

    const result = resolveRhythm(manifest, SNAPSHOT, mixed, mixedTags, { scoreMatrix: matrix })
    expect(result[0].variantKey).toBe('contents-27')
    expect(result[0].poolSize).toBe(1)
  })
})
