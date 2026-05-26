/**
 * @file Engine-side types for the custom-component pipeline
 * @module engine/custom-component/types
 * @category engine
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — P0 stubs; richer shapes (CandidateValue, ResolvedToken, AliasPayload) land in P1+
 */

export interface ParsedHtml {
  readonly raw: string
}

export interface ParsedCss {
  readonly raw: string
}

export interface TokenMapping {
  readonly selector: string
  readonly property: string
  readonly rawValue: string
  readonly tokenName: string | null
}

export interface AliasPayload {
  readonly componentName: string
  readonly variables: readonly {
    readonly name: string
    readonly value: string
    readonly aliasOf: string | null
  }[]
}
