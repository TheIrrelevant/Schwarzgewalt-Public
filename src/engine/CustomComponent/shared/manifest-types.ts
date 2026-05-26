/**
 * @file Token + text style manifest entry types — moved out of the (now-deleted) token-suggester module
 * @module engine/custom-component/shared/manifest-types
 * @category engine
 * @last-updated 2026-05-12T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — extracted from token-suggester.ts so manifest files keep working after phase2-builder wipe
 */

export type SystemTokenType = 'color' | 'number' | 'string' | 'unknown'

export interface SystemTokenManifestEntry {
  readonly id: string
  readonly name: string
  readonly type: SystemTokenType
  /** Resolved value: hex for color, px-string or number for number, raw for string. */
  readonly value: string | number
  /** Optional source token group / collection name from the Figma variables manifest. */
  readonly collection: string | null
}

export interface TextStyleManifestEntry {
  readonly id: string
  readonly name: string
  /**
   * Published library key (Style.key from Figma plugin API). Set when the style has been
   * published as part of a team library; empty for unpublished local-only styles. The walker
   * post-pass uses this with `figma.importStyleByKeyAsync` to bring the style into the
   * working file before binding.
   */
  readonly key?: string
}
