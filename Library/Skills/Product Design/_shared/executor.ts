/**
 * @file Skill executor — resolves SKILL.md manifest into ordered template picks
 * @module library/skills/product-design/_shared/executor
 * @category library
 * @depends Library/skills/Product Design/_shared/manifest-schema.ts
 * @depends Library/skills/Product Design/_shared/tag-query.ts
 * @depends Library/Product Design/index.ts
 */

import yaml from 'js-yaml'
import {
  SubskillManifestSchema,
  ParentGateManifestSchema,
  type SubskillManifest,
  type ParentGateManifest,
  type RoleSpec,
  type TemplateTag,
} from './manifest-schema'
import {
  queryCandidates,
  pickRandom,
  makeSeededRng,
  type CandidateEntry,
} from './tag-query'
import {
  rankByProduct,
  trimToTopN,
  DEFAULT_THRESHOLDS,
  type ScoreThresholds,
} from './score-rank'
import {
  PRODUCT_CATEGORIES,
  type ProductCategoryKey,
  type ScoreMatrix,
} from './score-matrix'

const FRONTMATTER_RE = /^---\s*\n([\s\S]*?)\n---\s*(?:\n([\s\S]*))?$/

export function parseSkillFile(raw: string): { frontmatter: unknown; body: string } {
  const match = raw.match(FRONTMATTER_RE)
  if (match === null) {
    throw new Error('Skill file is missing YAML frontmatter delimited by --- markers')
  }
  const frontmatter = yaml.load(match[1])
  const body = match[2] ?? ''
  return { frontmatter, body }
}

export function parseSubskillManifest(raw: string): SubskillManifest {
  const { frontmatter } = parseSkillFile(raw)
  return SubskillManifestSchema.parse(frontmatter)
}

export function parseParentGateManifest(raw: string): ParentGateManifest {
  const { frontmatter } = parseSkillFile(raw)
  return ParentGateManifestSchema.parse(frontmatter)
}

export interface SnapshotInputs {
  readonly [key: string]: boolean | string | number | undefined
}

export interface ExecutorSnapshot {
  readonly productType: string
  readonly productCategory: string
  readonly productName: string
  readonly inputs?: SnapshotInputs
}

export interface ResolvedRole {
  readonly role: string
  readonly category: string
  readonly variantKey: string | null
  readonly poolSize: number
  readonly skipped: boolean
  readonly skipReason?: string
}

export interface ResolveOptions {
  readonly seed?: string
  readonly avoidDuplicates?: boolean
  readonly scoreMatrix?: ScoreMatrix
}

const DEFAULT_OPTIONS = {
  seed: '',
  avoidDuplicates: true,
} as const

function isProductCategoryKey(value: string): value is ProductCategoryKey {
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value)
}

function thresholdsForRole(role: RoleSpec): ScoreThresholds {
  return {
    minFit: role.minFit ?? DEFAULT_THRESHOLDS.minFit,
    minUsage: role.minUsage ?? DEFAULT_THRESHOLDS.minUsage,
    minAesthetic: role.minAesthetic ?? DEFAULT_THRESHOLDS.minAesthetic,
    topN: role.topN ?? DEFAULT_THRESHOLDS.topN,
  }
}

function applyScoreFilter(
  pool: readonly string[],
  role: RoleSpec,
  productCategory: string,
  scoreMatrix: ScoreMatrix | undefined,
): readonly string[] {
  if (scoreMatrix === undefined) return pool
  if (!isProductCategoryKey(productCategory)) return pool
  const thresholds = thresholdsForRole(role)
  const ranked = rankByProduct(pool, productCategory, scoreMatrix, thresholds)
  const trimmed = trimToTopN(ranked, thresholds.topN)
  return Object.freeze(trimmed.map((r) => r.variantKey))
}

function resolveSeed(snapshot: ExecutorSnapshot, override: string | undefined): string {
  if (override !== undefined && override.length > 0) return override
  return `${snapshot.productName}:${snapshot.productCategory}:${snapshot.productType}`
}

function isOptionalRoleEnabled(role: RoleSpec, inputs: SnapshotInputs | undefined): boolean {
  if (role.optional === undefined) return true
  const value = inputs?.[role.optional]
  return Boolean(value)
}

export function resolveRhythm(
  manifest: SubskillManifest,
  snapshot: ExecutorSnapshot,
  candidates: readonly CandidateEntry[],
  tagsByVariant: Readonly<Record<string, TemplateTag>>,
  options: ResolveOptions = {},
): readonly ResolvedRole[] {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  const rng = makeSeededRng(resolveSeed(snapshot, opts.seed))
  const usedVariants = new Set<string>()
  const out: ResolvedRole[] = []

  for (const role of manifest.rhythm) {
    if (!isOptionalRoleEnabled(role, snapshot.inputs)) {
      out.push({
        role: role.role,
        category: role.category,
        variantKey: null,
        poolSize: 0,
        skipped: true,
        skipReason: `optional input "${role.optional}" is falsy`,
      })
      continue
    }

    const taggedPool = queryCandidates(candidates, role.category, role.tags, tagsByVariant)
    const pool = applyScoreFilter(taggedPool, role, snapshot.productCategory, opts.scoreMatrix)
    if (pool.length === 0) {
      out.push({
        role: role.role,
        category: role.category,
        variantKey: null,
        poolSize: 0,
        skipped: false,
        skipReason: 'no templates match the tag filter',
      })
      continue
    }

    const exclude = opts.avoidDuplicates ? usedVariants : new Set<string>()
    const pick = pickRandom(pool, rng, exclude)
    if (pick === null) {
      const fallback = pickRandom(pool, rng, new Set())
      if (fallback === null) {
        out.push({
          role: role.role,
          category: role.category,
          variantKey: null,
          poolSize: pool.length,
          skipped: false,
          skipReason: 'pool exhausted by avoidDuplicates',
        })
        continue
      }
      usedVariants.add(fallback.variantKey)
      out.push({
        role: role.role,
        category: role.category,
        variantKey: fallback.variantKey,
        poolSize: pool.length,
        skipped: false,
      })
      continue
    }

    usedVariants.add(pick.variantKey)
    out.push({
      role: role.role,
      category: role.category,
      variantKey: pick.variantKey,
      poolSize: pool.length,
      skipped: false,
    })
  }

  return Object.freeze(out)
}

export interface GateViolation {
  readonly checkSet: 'structure' | 'tokens' | 'layout' | 'brand'
  readonly rule: string
  readonly detail: string
}

export interface GateResult {
  readonly ok: boolean
  readonly violations: readonly GateViolation[]
}

export function evaluateStructureGate(
  manifest: ParentGateManifest,
  resolved: readonly ResolvedRole[],
): GateResult {
  const violations: GateViolation[] = []
  const structureRules = manifest.checks.structure ?? []

  for (const rule of structureRules) {
    if (rule === 'all rhythm roles produced a Figma frame') {
      const missing = resolved.filter((r) => !r.skipped && r.variantKey === null)
      if (missing.length > 0) {
        violations.push({
          checkSet: 'structure',
          rule,
          detail: `${missing.length} role(s) failed to resolve a template: ${missing.map((m) => m.role).join(', ')}`,
        })
      }
    }
  }

  return { ok: violations.length === 0, violations: Object.freeze(violations) }
}
