/**
 * @file alias-builder — Build a categorised list of alias tokens from the source CSS and the snap
 *       state. Each alias describes one (selector, property-group) pair: a Figma variable name,
 *       its hierarchical path under `CustomComponents/<componentName>/<Category>/`, and how it
 *       resolves — to a DS primitive via VARIABLE_ALIAS when the snap accepted it, or to a literal
 *       value otherwise. The snap functions already merge auto-snap with user overrides, so the
 *       output here treats snap state as ground truth.
 * @module engine/custom-component/phase3-content/alias-builder
 * @category engine
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 — selector-grouped alias generation. Width+height with identical values on the
 *              same selector collapse to a single `<selector>-size` alias.
 *              Added 'Effect' category + exported naming helpers (sanitiseComponentName,
 *              selectorToBase, aliasNameFor, aliasPathFor, ROOT_GROUP) so style-to-figma can
 *              produce alias paths that match this module's canonical format.
 */

import { parse, type HTMLElement } from 'node-html-parser'
import type { SystemTokenManifestEntry } from '../shared/manifest-types'
import {
  snapColorsInCss,
  type ColorOverridesInput,
} from './token-snap'
import {
  snapNumericInCss,
  type NumericOverridesInput,
} from './token-snap-numeric'

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type AliasCategory = 'Color' | 'Size' | 'Spacing' | 'Shape' | 'Border' | 'Effect'

export interface AliasBinding {
  readonly selector: string
  readonly property: string
  readonly matchIndex: number
}

export interface AliasEntry {
  /** Variable leaf name, e.g. `knob-background`, `knob-size`. */
  readonly name: string
  readonly category: AliasCategory
  /** Full Figma variable path: `CustomComponents/<componentName>/<Category>/<name>`. */
  readonly figmaPath: string
  readonly resolvedType: 'COLOR' | 'FLOAT'
  /** DS primitive token name when the snap accepted; null → alias resolves to the literal. */
  readonly primitiveTokenName: string | null
  /** Resolved value: hex string for COLOR, px number for FLOAT. */
  readonly literalValue: number | string
  /** Every (selector, property, matchIndex) that should bind to this alias. */
  readonly bindings: readonly AliasBinding[]
}

export interface AliasBuilderInput {
  readonly componentName: string
  readonly css: string
  readonly systemTokens: readonly SystemTokenManifestEntry[]
  readonly tokenOverrides: ColorOverridesInput & NumericOverridesInput
  /**
   * Optional HTML source. When provided, alias-builder filters out aliases whose selectors don't
   * match any HTML element — preventing orphan variables in Figma. Omit (or pass empty) to skip
   * the filter (every alias from the snap state is kept).
   */
  readonly html?: string
}

export interface AliasBuilderResult {
  readonly aliases: readonly AliasEntry[]
  /** Adapted CSS after both color and numeric snap passes — useful for downstream preview/debug. */
  readonly adaptedCss: string
}

// ---------------------------------------------------------------------------
// Property → semantic suffix routing
// ---------------------------------------------------------------------------

function getColorSuffix(prop: string): string | null {
  if (prop === 'background' || prop === 'background-color') return 'background'
  if (prop === 'color') return 'color'
  // Border shorthand + per-side shorthand (e.g. `border: 1px solid #000`, `border-top: ...`)
  // CSS colour token-snap reports the colour part under the shorthand property name, so we
  // must route those to a `border` colour alias as well as the explicit `*-color` variants.
  if (prop === 'border-color' || prop === 'border') return 'border'
  if (prop === 'border-top' || prop === 'border-right' || prop === 'border-bottom' || prop === 'border-left') return 'border'
  if (prop.startsWith('border-') && prop.endsWith('-color')) return 'border'
  // Outline shorthand + outline-color
  if (prop === 'outline' || prop === 'outline-color') return 'outline'
  return null
}

interface NumericMeta {
  readonly suffix: string
  readonly category: AliasCategory
}

function getNumericMeta(prop: string): NumericMeta | null {
  // Size — width/height resolved with merge logic in a later pass.
  if (prop === 'width') return { suffix: 'width', category: 'Size' }
  if (prop === 'height') return { suffix: 'height', category: 'Size' }
  if (prop === 'min-width' || prop === 'min-height' || prop === 'max-width' || prop === 'max-height') {
    return { suffix: prop, category: 'Size' }
  }
  // Spacing
  if (prop === 'padding' || prop.startsWith('padding-')) {
    return { suffix: prop, category: 'Spacing' }
  }
  if (prop === 'margin' || prop.startsWith('margin-')) {
    return { suffix: prop, category: 'Spacing' }
  }
  if (prop === 'gap' || prop === 'row-gap' || prop === 'column-gap') {
    return { suffix: prop, category: 'Spacing' }
  }
  // Shape
  if (prop === 'border-radius' || prop.endsWith('-radius')) {
    return { suffix: 'radius', category: 'Shape' }
  }
  // Border width
  if (prop === 'border-width' || (prop.startsWith('border-') && prop.endsWith('-width'))) {
    return { suffix: 'border-width', category: 'Border' }
  }
  // Border shorthand carries a px value (border: 1px solid #000) — token-snap reports the
  // number too. Route it to border-width alias.
  if (prop === 'border' || prop === 'border-top' || prop === 'border-right' || prop === 'border-bottom' || prop === 'border-left') {
    return { suffix: 'border-width', category: 'Border' }
  }
  return null
}

/** Resolve the subset of selectors that match at least one element in the HTML. */
function selectorsPresentInHtml(html: string, selectors: readonly string[]): Set<string> {
  const trimmed = html.trim()
  if (trimmed.length === 0 || selectors.length === 0) return new Set()
  let root: HTMLElement
  try {
    root = parse(trimmed, { lowerCaseTagName: false, comment: false })
  } catch {
    return new Set()
  }
  const present = new Set<string>()
  for (const sel of selectors) {
    try {
      if (root.querySelectorAll(sel).length > 0) present.add(sel)
    } catch {
      // Invalid selector (e.g. pseudo-element) — skip.
    }
  }
  return present
}

// ---------------------------------------------------------------------------
// Naming helpers
// ---------------------------------------------------------------------------

export const ROOT_GROUP = 'CustomComponents'

export function sanitiseComponentName(name: string): string {
  const cleaned = name.trim().replace(/[^\w\s.-]/g, '').replace(/\s+/g, ' ').slice(0, 60)
  return cleaned.length > 0 ? cleaned : 'Component'
}

export function selectorToBase(selector: string): string {
  const cleaned = selector
    .trim()
    .replace(/[.#]/g, '')
    .replace(/::/g, '_')
    .replace(/[^\w-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
  return cleaned.length > 0 ? cleaned : 'root'
}

export function aliasNameFor(selector: string, suffix: string): string {
  return `${selectorToBase(selector)}-${suffix}`
}

export function aliasPathFor(componentName: string, category: AliasCategory, name: string): string {
  return `${ROOT_GROUP}/${sanitiseComponentName(componentName)}/${category}/${name}`
}

// ---------------------------------------------------------------------------
// Pre-alias accumulator (mutable inside this module, frozen on output)
// ---------------------------------------------------------------------------

interface PreAlias {
  selector: string
  suffix: string
  category: AliasCategory
  resolvedType: 'COLOR' | 'FLOAT'
  primitiveTokenName: string | null
  literalValue: number | string
  bindings: AliasBinding[]
}

function preAliasKey(selector: string, suffix: string): string {
  return `${selector}::${suffix}`
}

// ---------------------------------------------------------------------------
// Main entry
// ---------------------------------------------------------------------------

export function buildAliasMap(input: AliasBuilderInput): AliasBuilderResult {
  const { componentName, css, systemTokens, tokenOverrides, html } = input

  const trimmedCss = css.trim()
  if (trimmedCss.length === 0 || systemTokens.length === 0) {
    return { aliases: [], adaptedCss: css }
  }

  // Snap state is ground truth — both auto-snap and user overrides are already merged inside.
  const colorRes = snapColorsInCss(css, systemTokens, { overrides: tokenOverrides })
  const numericRes = snapNumericInCss(colorRes.adaptedCss, systemTokens, { overrides: tokenOverrides })

  const pre = new Map<string, PreAlias>()

  // ---- Colors ----
  for (const snap of colorRes.snaps) {
    if (snap.rawHex === null) continue
    for (const usage of snap.usages) {
      const suffix = getColorSuffix(usage.property)
      if (suffix === null) continue

      const key = preAliasKey(usage.selector, suffix)
      const existing = pre.get(key)
      const binding: AliasBinding = {
        selector: usage.selector,
        property: usage.property,
        matchIndex: usage.matchIndex,
      }

      if (existing === undefined) {
        const accepted = usage.accepted && usage.tokenHex !== null
        pre.set(key, {
          selector: usage.selector,
          suffix,
          category: 'Color',
          resolvedType: 'COLOR',
          primitiveTokenName: accepted ? usage.tokenName : null,
          literalValue: accepted && usage.tokenHex !== null ? usage.tokenHex : snap.rawHex,
          bindings: [binding],
        })
      } else {
        existing.bindings.push(binding)
      }
    }
  }

  // ---- Numerics ----
  for (const snap of numericRes.snaps) {
    for (const usage of snap.usages) {
      const meta = getNumericMeta(usage.property)
      if (meta === null) continue

      const key = preAliasKey(usage.selector, meta.suffix)
      const existing = pre.get(key)
      const binding: AliasBinding = {
        selector: usage.selector,
        property: usage.property,
        matchIndex: usage.matchIndex,
      }

      if (existing === undefined) {
        const accepted = usage.accepted && usage.tokenValue !== null
        pre.set(key, {
          selector: usage.selector,
          suffix: meta.suffix,
          category: meta.category,
          resolvedType: 'FLOAT',
          primitiveTokenName: accepted ? usage.tokenName : null,
          literalValue: accepted && usage.tokenValue !== null ? usage.tokenValue : snap.px,
          bindings: [binding],
        })
      } else {
        existing.bindings.push(binding)
      }
    }
  }

  // ---- Width + Height merge per selector when both alias entries resolve identically ----
  const selectors = new Set<string>()
  for (const p of pre.values()) selectors.add(p.selector)
  for (const sel of selectors) {
    const wKey = preAliasKey(sel, 'width')
    const hKey = preAliasKey(sel, 'height')
    const w = pre.get(wKey)
    const h = pre.get(hKey)
    if (w === undefined || h === undefined) continue
    if (w.primitiveTokenName !== h.primitiveTokenName) continue
    if (w.literalValue !== h.literalValue) continue
    pre.set(preAliasKey(sel, 'size'), {
      selector: sel,
      suffix: 'size',
      category: 'Size',
      resolvedType: 'FLOAT',
      primitiveTokenName: w.primitiveTokenName,
      literalValue: w.literalValue,
      bindings: [...w.bindings, ...h.bindings],
    })
    pre.delete(wKey)
    pre.delete(hKey)
  }

  // ---- Optional HTML-aware filter: drop bindings whose selectors don't match any element ----
  // Orphan selectors (present in CSS but unused by the HTML being adapted) would otherwise
  // create unused Figma variables. When html is omitted we keep every binding.
  let presentSelectors: Set<string> | null = null
  if (html !== undefined && html.trim().length > 0) {
    const allSelectors = new Set<string>()
    for (const p of pre.values()) for (const b of p.bindings) allSelectors.add(b.selector)
    presentSelectors = selectorsPresentInHtml(html, [...allSelectors])
  }

  // ---- Freeze to AliasEntry[] ----
  const aliases: AliasEntry[] = []
  for (const p of pre.values()) {
    const bindings = presentSelectors === null
      ? p.bindings
      : p.bindings.filter((b) => presentSelectors!.has(b.selector))
    if (bindings.length === 0) continue // alias has no usable binding → drop
    const name = aliasNameFor(p.selector, p.suffix)
    aliases.push({
      name,
      category: p.category,
      figmaPath: aliasPathFor(componentName, p.category, name),
      resolvedType: p.resolvedType,
      primitiveTokenName: p.primitiveTokenName,
      literalValue: p.literalValue,
      bindings,
    })
  }

  // Deterministic ordering: Category → name (alphabetical).
  const categoryOrder: Record<AliasCategory, number> = {
    Color: 0,
    Size: 1,
    Spacing: 2,
    Shape: 3,
    Border: 4,
    Effect: 5,
  }
  aliases.sort((a, b) => {
    const co = categoryOrder[a.category] - categoryOrder[b.category]
    if (co !== 0) return co
    return a.name.localeCompare(b.name)
  })

  return { aliases, adaptedCss: numericRes.adaptedCss }
}
