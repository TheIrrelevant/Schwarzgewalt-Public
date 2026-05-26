/**
 * @file Product Design template index — single source of truth (runtime)
 * @module library/product-design/index
 * @category library
 * @depends library/product-design/index.json
 * @description
 *   Runtime adapter: discovers every template file under each ProductType
 *   folder via `import.meta.glob`, then merges with the curated config from
 *   `index.json` (category labels + recommended order per productCategory).
 *
 *   Both the wizard UI (StepProductDetails) and the engine (executor /
 *   template-registry) consume this index. Adding a new template file requires
 *   zero code edits elsewhere — drop a file under
 *   `Library/Product Design/<ProductType>/<Category>/<key>-NN.ts`, export a
 *   single `build*<NN>(rootFrameId: string): string` function, and it appears
 *   in the dropdown plus becomes executable.
 *
 *   Editing labels or recommended order is a JSON-only change.
 */

import type { ProductType, SectionTemplate } from '../../src/types/product-design'
import config from './index.json'

type BuildFn = (rootFrameId: string) => string
type TemplateModule = Record<string, BuildFn | unknown>

export interface TemplateEntry {
  readonly productType: ProductType
  readonly categoryKey: string
  readonly variantKey: string
  readonly variantNumber: number
  readonly build: BuildFn
}

const CATEGORY_LABELS = config.categoryLabels as Readonly<Record<string, string>>
const CATEGORY_ORDER = config.categoryOrder as Readonly<Record<ProductType, readonly string[]>>
const PRODUCT_CATEGORY_PRESETS_RAW = config.productCategoryPresets as Readonly<
  Record<ProductType, Readonly<Record<string, readonly string[]>>>
>

const VARIANT_KEY_RE = /^(.+)-(\d+)$/

const webModules = import.meta.glob<TemplateModule>('./Web Site/**/*.ts', { eager: true })
const appModules = import.meta.glob<TemplateModule>('./App/**/*.ts', { eager: true })
const desktopModules = import.meta.glob<TemplateModule>('./Desktop/**/*.ts', { eager: true })
const customComponentModules = import.meta.glob<TemplateModule>('./Custom Component/**/*.ts', { eager: true })

function fileNameFromPath(path: string): string {
  const segments = path.split('/')
  const last = segments[segments.length - 1]
  return last.replace(/\.ts$/, '')
}

function pickBuildFn(mod: TemplateModule): BuildFn | null {
  for (const value of Object.values(mod)) {
    if (typeof value === 'function') return value as BuildFn
  }
  return null
}

function discover(productType: ProductType, modules: Record<string, TemplateModule>): readonly TemplateEntry[] {
  const entries: TemplateEntry[] = []
  for (const [path, mod] of Object.entries(modules)) {
    const variantKey = fileNameFromPath(path)
    const match = variantKey.match(VARIANT_KEY_RE)
    if (match === null) continue

    const categoryKey = match[1]
    const variantNumber = Number.parseInt(match[2], 10)
    const build = pickBuildFn(mod)
    if (build === null) continue

    entries.push({ productType, categoryKey, variantKey, variantNumber, build })
  }
  return Object.freeze(
    entries.sort((a, b) => {
      if (a.categoryKey !== b.categoryKey) return a.categoryKey.localeCompare(b.categoryKey)
      return a.variantNumber - b.variantNumber
    }),
  )
}

export const TEMPLATE_INDEX: Readonly<Record<ProductType, readonly TemplateEntry[]>> = Object.freeze({
  web: discover('web', webModules),
  app: discover('app', appModules),
  desktop: discover('desktop', desktopModules),
  'custom-component': discover('custom-component', customComponentModules),
})

export const TEMPLATE_REGISTRY: Readonly<Record<string, BuildFn>> = (() => {
  const map: Record<string, BuildFn> = {}
  for (const entries of Object.values(TEMPLATE_INDEX)) {
    for (const entry of entries) {
      map[entry.variantKey] = entry.build
    }
  }
  return Object.freeze(map)
})()

export function getCategoryLabel(categoryKey: string): string {
  return CATEGORY_LABELS[categoryKey] ?? categoryKey
}

export const PRODUCT_CATEGORY_PRESETS = PRODUCT_CATEGORY_PRESETS_RAW

export function getCategoriesForProductType(productType: ProductType): readonly SectionTemplate[] {
  const entries = TEMPLATE_INDEX[productType]
  const grouped = new Map<string, SectionTemplate>()
  for (const entry of entries) {
    const existing = grouped.get(entry.categoryKey)
    const variant = { key: entry.variantKey, label: entry.variantKey }
    if (existing === undefined) {
      grouped.set(entry.categoryKey, {
        key: entry.categoryKey,
        label: getCategoryLabel(entry.categoryKey),
        variants: [variant],
      })
    } else {
      grouped.set(entry.categoryKey, {
        ...existing,
        variants: [...existing.variants, variant],
      })
    }
  }
  return Object.freeze(Array.from(grouped.values()))
}

/**
 * Returns every Library category for the given productType in the canonical
 * order defined by `CATEGORY_ORDER` in index.json. Header is always first,
 * Footer always last, with the opinionated content order in between. The
 * productCategory parameter is accepted for API stability but no longer
 * influences ordering — it remains available via PRODUCT_CATEGORY_PRESETS for
 * use cases like default variant selection.
 *
 * Any Library categories not listed in CATEGORY_ORDER (e.g. a new category
 * added to the filesystem before its index.json entry exists) are appended
 * last so they remain reachable.
 */
export function getSectionTemplatesFor(productType: ProductType, _productCategory: string): readonly SectionTemplate[] {
  const all = getCategoriesForProductType(productType)
  if (all.length === 0) return all

  const byKey = new Map(all.map((c) => [c.key, c]))
  const seen = new Set<string>()
  const ordered: SectionTemplate[] = []

  for (const key of CATEGORY_ORDER[productType]) {
    const cat = byKey.get(key)
    if (cat !== undefined && !seen.has(key)) {
      ordered.push(cat)
      seen.add(key)
    }
  }

  for (const cat of all) {
    if (!seen.has(cat.key)) {
      ordered.push(cat)
      seen.add(cat.key)
    }
  }

  return Object.freeze(ordered)
}
