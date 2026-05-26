/**
 * @file Pool per-state AliasEntry lists into a per-mode multi-value alias shape
 * @module engine/custom-component/phase3-content/multi-mode-alias
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.2.a — initial multi-mode aggregation. State-keyed AliasEntry[]
 *              merge by `figmaPath` and produce one MultiModeAlias per unique path with
 *              per-mode { primitiveTokenName, literalValue }. Missing modes fall back to the
 *              first defined state so Figma variables always carry a value per mode.
 * @depends alias-builder.ts
 */

import type { AliasCategory, AliasEntry } from './alias-builder'

export interface AliasModeValue {
  readonly primitiveTokenName: string | null
  readonly literalValue: number | string
}

export interface MultiModeAlias {
  readonly figmaPath: string
  readonly category: AliasCategory
  readonly resolvedType: 'COLOR' | 'FLOAT'
  /**
   * Mode name → per-mode resolution. Key order matches the `modeOrder` input — preserved so the
   * Figma variable collection can be set up with modes in the same canonical sequence.
   */
  readonly modes: Readonly<Record<string, AliasModeValue>>
}

export interface MultiModeBuilderInput {
  /** Per-state alias snapshots — typically one AliasEntry[] per walker state. */
  readonly aliasesByState: Readonly<Record<string, readonly AliasEntry[]>>
  /** Canonical mode order. Drives Figma collection mode sequence and ensures determinism. */
  readonly modeOrder: readonly string[]
}

interface Accumulator {
  category: AliasCategory
  resolvedType: 'COLOR' | 'FLOAT'
  values: Map<string, AliasModeValue>
}

export function buildMultiModeAliases(input: MultiModeBuilderInput): readonly MultiModeAlias[] {
  const { aliasesByState, modeOrder } = input

  const accumulator = new Map<string, Accumulator>()

  for (const mode of modeOrder) {
    const aliases = aliasesByState[mode] ?? []
    for (const alias of aliases) {
      const existing = accumulator.get(alias.figmaPath)
      const modeValue: AliasModeValue = {
        primitiveTokenName: alias.primitiveTokenName,
        literalValue: alias.literalValue,
      }
      if (existing === undefined) {
        accumulator.set(alias.figmaPath, {
          category: alias.category,
          resolvedType: alias.resolvedType,
          values: new Map([[mode, modeValue]]),
        })
      } else {
        existing.values.set(mode, modeValue)
      }
    }
  }

  const sortedPaths = Array.from(accumulator.keys()).sort()
  const result: MultiModeAlias[] = []

  for (const figmaPath of sortedPaths) {
    const acc = accumulator.get(figmaPath)
    if (acc === undefined) continue
    const firstDefined = pickFirstDefined(acc.values, modeOrder)
    const modes: Record<string, AliasModeValue> = {}
    for (const mode of modeOrder) {
      modes[mode] = acc.values.get(mode) ?? firstDefined
    }
    result.push({
      figmaPath,
      category: acc.category,
      resolvedType: acc.resolvedType,
      modes,
    })
  }

  return result
}

function pickFirstDefined(
  values: Map<string, AliasModeValue>,
  modeOrder: readonly string[],
): AliasModeValue {
  for (const mode of modeOrder) {
    const v = values.get(mode)
    if (v !== undefined) return v
  }
  // Unreachable in practice: builder only creates accumulators when at least one mode is set.
  return { primitiveTokenName: null, literalValue: 0 }
}
