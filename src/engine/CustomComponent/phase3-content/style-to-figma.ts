/**
 * @file Property registry — bridges WalkerNode fields to Figma plugin API + alias auto-gen contract
 * @module engine/custom-component/phase3-content/style-to-figma
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 2 audit fix — registry of 16 aliasable properties (font-weight removed,
 *              text styles applied directly in Figma). aliasName now uses alias-builder's
 *              canonical path format `CustomComponents/<componentName>/<Category>/<role>-<aliasKey>`.
 *              PropertyDescriptor gains a `category: AliasCategory` field so the emitter can route
 *              walker-derived aliases through the same hierarchy as CSS-source aliases.
 * @depends walker-types.ts
 * @depends alias-builder.ts
 */

import type { WalkerColor, WalkerNode, WalkerNodeType } from './walker-types'
import {
  aliasPathFor,
  type AliasCategory,
} from './alias-builder'

/** Value type of the alias variable that backs this property in Figma. */
export type AliasValueType = 'COLOR' | 'NUMBER' | 'STRING'

/**
 * Resolved value extracted from a WalkerNode for one aliasable property.
 * - `'absent'` means the walker did not produce a value for this property on this node — skip alias.
 */
export type ExtractedValue =
  | { readonly kind: 'color'; readonly value: WalkerColor }
  | { readonly kind: 'number'; readonly value: number }
  | { readonly kind: 'string'; readonly value: string }
  | { readonly kind: 'absent' }

export interface PropertyDescriptor {
  /** kebab-case segment used as the alias leaf suffix. Combined with role to form the alias name. */
  readonly aliasKey: string
  /** Figma plugin API field on the created node (e.g., `cornerRadius`, `fills`). */
  readonly figmaField: string
  /** Type of value that backs the alias variable in Figma. */
  readonly valueType: AliasValueType
  /** Category bucket used in the alias hierarchy (`CustomComponents/<comp>/<Category>/...`). */
  readonly category: AliasCategory
  /** Node types this property applies to. `null` = all. */
  readonly nodeTypes: readonly WalkerNodeType[] | null
  /** Reads the property value from a WalkerNode. */
  readonly extract: (node: WalkerNode) => ExtractedValue
}

function num(value: number | null | undefined): ExtractedValue {
  if (typeof value !== 'number' || !Number.isFinite(value)) return { kind: 'absent' }
  return { kind: 'number', value }
}

function color(value: WalkerColor | null | undefined): ExtractedValue {
  if (!value) return { kind: 'absent' }
  return { kind: 'color', value }
}

function str(value: string | null | undefined): ExtractedValue {
  if (value === null || value === undefined || value === '') return { kind: 'absent' }
  return { kind: 'string', value }
}

export const PROPERTY_REGISTRY: readonly PropertyDescriptor[] = [
  {
    aliasKey: 'width',
    figmaField: 'width',
    valueType: 'NUMBER',
    category: 'Size',
    nodeTypes: null,
    extract: (n) => num(n.width),
  },
  {
    aliasKey: 'height',
    figmaField: 'height',
    valueType: 'NUMBER',
    category: 'Size',
    nodeTypes: null,
    extract: (n) => num(n.height),
  },
  {
    aliasKey: 'fill',
    figmaField: 'fills',
    valueType: 'COLOR',
    category: 'Color',
    nodeTypes: null,
    extract: (n) => {
      const f = n.fills[0]
      // Only solid fills carry a directly-aliasable colour. Gradient fills are alias-bound at
      // the per-stop level in a future pass.
      return color(f !== undefined && f.type === 'SOLID' ? f.color : null)
    },
  },
  {
    aliasKey: 'stroke',
    figmaField: 'strokes',
    valueType: 'COLOR',
    category: 'Color',
    nodeTypes: null,
    extract: (n) => color(n.strokes[0]?.color ?? null),
  },
  {
    aliasKey: 'stroke-weight',
    figmaField: 'strokeWeight',
    valueType: 'NUMBER',
    category: 'Border',
    nodeTypes: null,
    extract: (n) => num(n.strokeWeight),
  },
  {
    aliasKey: 'corner-radius',
    figmaField: 'cornerRadius',
    valueType: 'NUMBER',
    category: 'Shape',
    nodeTypes: ['FRAME', 'RECTANGLE'],
    extract: (n) => num(n.cornerRadius),
  },
  {
    aliasKey: 'opacity',
    figmaField: 'opacity',
    valueType: 'NUMBER',
    category: 'Effect',
    nodeTypes: null,
    extract: (n) => (n.opacity === 1 ? { kind: 'absent' } : num(n.opacity)),
  },
  {
    aliasKey: 'font-family',
    figmaField: 'fontName',
    valueType: 'STRING',
    category: 'Effect',
    nodeTypes: ['TEXT'],
    extract: (n) => str(n.text?.fontFamily ?? null),
  },
  {
    aliasKey: 'font-size',
    figmaField: 'fontSize',
    valueType: 'NUMBER',
    category: 'Size',
    nodeTypes: ['TEXT'],
    extract: (n) => num(n.text?.fontSize ?? null),
  },
  {
    aliasKey: 'line-height',
    figmaField: 'lineHeight',
    valueType: 'NUMBER',
    category: 'Size',
    nodeTypes: ['TEXT'],
    extract: (n) => num(n.text?.lineHeight ?? null),
  },
  {
    aliasKey: 'letter-spacing',
    figmaField: 'letterSpacing',
    valueType: 'NUMBER',
    category: 'Spacing',
    nodeTypes: ['TEXT'],
    extract: (n) => num(n.text?.letterSpacing ?? null),
  },
  {
    aliasKey: 'padding-top',
    figmaField: 'paddingTop',
    valueType: 'NUMBER',
    category: 'Spacing',
    nodeTypes: ['FRAME'],
    extract: (n) => num(n.layout?.paddingTop ?? null),
  },
  {
    aliasKey: 'padding-right',
    figmaField: 'paddingRight',
    valueType: 'NUMBER',
    category: 'Spacing',
    nodeTypes: ['FRAME'],
    extract: (n) => num(n.layout?.paddingRight ?? null),
  },
  {
    aliasKey: 'padding-bottom',
    figmaField: 'paddingBottom',
    valueType: 'NUMBER',
    category: 'Spacing',
    nodeTypes: ['FRAME'],
    extract: (n) => num(n.layout?.paddingBottom ?? null),
  },
  {
    aliasKey: 'padding-left',
    figmaField: 'paddingLeft',
    valueType: 'NUMBER',
    category: 'Spacing',
    nodeTypes: ['FRAME'],
    extract: (n) => num(n.layout?.paddingLeft ?? null),
  },
  {
    aliasKey: 'item-spacing',
    figmaField: 'itemSpacing',
    valueType: 'NUMBER',
    category: 'Spacing',
    nodeTypes: ['FRAME'],
    extract: (n) => num(n.layout?.itemSpacing ?? null),
  },
]

/** Returns descriptors applicable to the given node type. */
export function descriptorsFor(nodeType: WalkerNodeType): readonly PropertyDescriptor[] {
  return PROPERTY_REGISTRY.filter((d) => d.nodeTypes === null || d.nodeTypes.includes(nodeType))
}

/**
 * Builds the canonical Figma variable path for a walker-derived alias.
 * Format: `CustomComponents/<componentName>/<Category>/<role>-<aliasKey>` — matches the
 * format produced by `alias-builder.ts` so emitter output is uniform across both sources.
 */
export function aliasName(
  componentName: string,
  category: AliasCategory,
  role: string,
  aliasKey: string,
): string {
  return aliasPathFor(componentName, category, `${role}-${aliasKey}`)
}

/**
 * Map a style-to-figma `aliasKey` to alias-builder's CSS-source suffix taxonomy.
 *
 * Walker emits computed values keyed by descriptor `aliasKey` (`fill`, `corner-radius`, …).
 * alias-builder, working from CSS source, groups bindings under different suffixes
 * (`background`, `radius`, …). The emitter needs both to talk to each other when matching
 * a walker node to an existing AliasEntry. Returns null when no CSS-source-side counterpart
 * exists (opacity, typography) — in that case the emitter creates a walker-only alias.
 */
export function toAliasBuilderSuffix(aliasKey: string): string | null {
  switch (aliasKey) {
    case 'fill':
      return 'background'
    case 'stroke':
      return 'border'
    case 'stroke-weight':
      return 'border-width'
    case 'corner-radius':
      return 'radius'
    case 'item-spacing':
      return 'gap'
    case 'width':
    case 'height':
    case 'padding-top':
    case 'padding-right':
    case 'padding-bottom':
    case 'padding-left':
      return aliasKey
    // No CSS-source counterpart — walker-only alias.
    case 'opacity':
    case 'font-family':
    case 'font-size':
    case 'line-height':
    case 'letter-spacing':
      return null
    default:
      return null
  }
}
