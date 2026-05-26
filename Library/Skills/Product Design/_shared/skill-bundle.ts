/**
 * @file Skill bundle — runtime loader for SKILL.md + Library tags
 * @module library/skills/product-design/_shared/skill-bundle
 * @category library
 * @depends Library/skills/Product Design/_shared/executor.ts
 * @depends Library/Product Design/index.json
 */

import {
  parseSubskillManifest,
  parseParentGateManifest,
  resolveRhythm,
  type ExecutorSnapshot,
  type ResolvedRole,
} from './executor'
import type { CandidateEntry } from './tag-query'
import type { ParentGateManifest, SubskillManifest, TemplateTag } from './manifest-schema'
import productDesignIndex from '../../../Product Design/index.json'

const subskillRawByPath = import.meta.glob<string>(
  '../*/*/SKILL.md',
  { eager: true, query: '?raw', import: 'default' },
)

const gateRawByPath = import.meta.glob<string>(
  '../*/SKILL.md',
  { eager: true, query: '?raw', import: 'default' },
)

const PRODUCT_TYPE_FOLDER: Readonly<Record<string, string>> = {
  web: 'Web Site',
  app: 'App',
  desktop: 'Desktop',
  'custom-component': 'Custom Component',
}

interface IndexJsonShape {
  readonly templateTags: Readonly<Record<string, TemplateTag>>
}

const TEMPLATE_TAGS = (productDesignIndex as unknown as IndexJsonShape).templateTags

export const templateTagsByVariant: Readonly<Record<string, TemplateTag>> = TEMPLATE_TAGS

export function getTemplateTag(variantKey: string): TemplateTag | undefined {
  return TEMPLATE_TAGS[variantKey]
}

const CANDIDATES: readonly CandidateEntry[] = (() => {
  const out: CandidateEntry[] = []
  for (const variantKey of Object.keys(TEMPLATE_TAGS)) {
    const match = variantKey.match(/^(.+)-(\d+)$/)
    if (match === null) continue
    out.push({ variantKey, categoryKey: match[1] })
  }
  return Object.freeze(out)
})()

function findSubskillRaw(productType: string, productCategory: string): string | null {
  const folder = PRODUCT_TYPE_FOLDER[productType]
  if (folder === undefined) return null
  const suffix = `/${folder}/${productCategory}/SKILL.md`
  for (const [path, raw] of Object.entries(subskillRawByPath)) {
    if (path.endsWith(suffix)) return raw
  }
  return null
}

function findGateRaw(productType: string): string | null {
  const folder = PRODUCT_TYPE_FOLDER[productType]
  if (folder === undefined) return null
  const suffix = `/${folder}/SKILL.md`
  for (const [path, raw] of Object.entries(gateRawByPath)) {
    if (path.endsWith(suffix)) return raw
  }
  return null
}

export interface SkillResolution {
  readonly subskill: SubskillManifest
  readonly gate: ParentGateManifest | null
  readonly resolved: readonly ResolvedRole[]
}

export interface ResolveSnapshotOptions {
  readonly seed?: string
}

export function listAvailableSubskills(): readonly { productType: string; productCategory: string }[] {
  const out: { productType: string; productCategory: string }[] = []
  for (const path of Object.keys(subskillRawByPath)) {
    const match = path.match(/\/([^/]+)\/([^/]+)\/SKILL\.md$/)
    if (match === null) continue
    const folder = match[1]
    const productCategory = match[2]
    const productType = Object.entries(PRODUCT_TYPE_FOLDER).find(([, name]) => name === folder)?.[0]
    if (productType === undefined) continue
    out.push({ productType, productCategory })
  }
  return Object.freeze(out)
}

export function hasSubskill(productType: string, productCategory: string): boolean {
  return findSubskillRaw(productType, productCategory) !== null
}

export function resolveSnapshot(
  snapshot: ExecutorSnapshot,
  options: ResolveSnapshotOptions = {},
): SkillResolution | null {
  const subskillRaw = findSubskillRaw(snapshot.productType, snapshot.productCategory)
  if (subskillRaw === null) return null

  const subskill = parseSubskillManifest(subskillRaw)

  const gateRaw = findGateRaw(snapshot.productType)
  const gate = gateRaw !== null ? parseParentGateManifest(gateRaw) : null

  const manifestDefaults: Record<string, boolean | string | number> = {}
  for (const input of subskill.inputs ?? []) {
    if (input.default !== undefined) {
      manifestDefaults[input.name] = input.default
    }
  }
  const mergedSnapshot: ExecutorSnapshot = {
    ...snapshot,
    inputs: { ...manifestDefaults, ...(snapshot.inputs ?? {}) },
  }

  const resolved = resolveRhythm(subskill, mergedSnapshot, CANDIDATES, TEMPLATE_TAGS, {
    seed: options.seed,
    avoidDuplicates: true,
  })

  return { subskill, gate, resolved }
}
