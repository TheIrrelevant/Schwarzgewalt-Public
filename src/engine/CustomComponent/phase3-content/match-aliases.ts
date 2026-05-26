/**
 * @file Match WalkerNode origin + property descriptor to an existing AliasEntry
 * @module engine/custom-component/phase3-content/match-aliases
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.1.b — pure matcher used by the emitter to decide whether a walker
 *              node's computed property should bind to an alias-builder alias or stay walker-only.
 * @depends alias-builder.ts
 * @depends style-to-figma.ts
 */

import type { AliasEntry } from './alias-builder'
import type { PropertyDescriptor } from './style-to-figma'
import { toAliasBuilderSuffix } from './style-to-figma'

export interface FindAliasInput {
  /** Class names attached to the walker node (no leading dot). */
  readonly classNames: readonly string[]
  /** Property descriptor we are trying to bind on this node. */
  readonly descriptor: PropertyDescriptor
  /** Candidate aliases — typically the full set produced by alias-builder for this component. */
  readonly aliases: readonly AliasEntry[]
}

/**
 * Search `aliases` for the entry whose CSS-source bindings target one of the node's class names
 * and whose property maps to the descriptor's `aliasKey`. Returns `null` when no match exists
 * or when the descriptor has no CSS-source counterpart (e.g. opacity, typography).
 *
 * Matching strategy:
 *   1. Translate `descriptor.aliasKey` → alias-builder suffix via `toAliasBuilderSuffix()`.
 *   2. For each class name on the node, test every alias whose `bindings.selector` equals
 *      `.${className}` (alias-builder stores selectors with the dot prefix).
 *   3. Compare alias.name's suffix (`<base>-<suffix>`) against the translated suffix.
 *   4. Special-case the width+height collapsed alias `<base>-size` for width/height descriptors.
 */
export function findAliasForNode(input: FindAliasInput): AliasEntry | null {
  const { classNames, descriptor, aliases } = input

  if (classNames.length === 0) return null

  const targetSuffix = toAliasBuilderSuffix(descriptor.aliasKey)
  if (targetSuffix === null) return null

  const sizeCollapsesToSize =
    descriptor.aliasKey === 'width' || descriptor.aliasKey === 'height'

  for (const className of classNames) {
    const selector = `.${className}`
    for (const alias of aliases) {
      const ownsSelector = alias.bindings.some((b) => b.selector === selector)
      if (!ownsSelector) continue

      if (aliasNameMatchesSuffix(alias.name, targetSuffix)) return alias
      if (sizeCollapsesToSize && aliasNameMatchesSuffix(alias.name, 'size')) return alias
    }
  }

  return null
}

/** alias-builder names follow `<base>-<suffix>` — check whether the trailing segment matches. */
function aliasNameMatchesSuffix(aliasName: string, suffix: string): boolean {
  return aliasName === suffix || aliasName.endsWith(`-${suffix}`)
}
