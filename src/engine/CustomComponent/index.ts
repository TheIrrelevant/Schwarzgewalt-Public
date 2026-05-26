/**
 * @file Public surface for the custom-component engine pipeline
 * @module engine/custom-component
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 5 -- single deterministic walker path. LLM-pipeline modules (agent-runtime,
 *              prompt-template, agent-context, spawn-agent, adapt-ds, bind-component, node-mapper,
 *              apply-shadow, shadow-match, elevation-style, text-style) removed.
 */

// Phase 1 -- parsers
export { parseHtml } from './phase1-details/html-parser'
export type { HtmlParseResult, HtmlParseSuccess, HtmlParseFailure } from './phase1-details/html-parser'
export { parseCss } from './phase1-details/css-parser'
export type { CssParseResult, CssParseSuccess, CssParseFailure, CssRule } from './phase1-details/css-parser'

// Phase 2 -- preview
export { composeSrcDoc } from './phase2-builder/compose-srcdoc'

// Phase 2 -- state extraction (walker multi-variant capture input)
export { extractFigmaObjects } from './phase2-builder/extract-figma-objects'
export type { FigmaObject } from './phase2-builder/extract-figma-objects'

// Phase 3 -- token snap (CSS -> design-system token mapping)
export { snapColorsInCss } from './phase3-content/token-snap'
export type { ColorSnap, ColorUsage, SnapResult, ColorOverrideValue, ColorOverridesInput } from './phase3-content/token-snap'
export { snapNumericInCss } from './phase3-content/token-snap-numeric'
export type {
  NumericSnap,
  NumericUsage,
  NumericSnapResult,
  NumericCategory,
  NumericOverrideValue,
  NumericOverridesInput,
} from './phase3-content/token-snap-numeric'
export { snapTypographyInCss } from './phase3-content/token-snap-typography'
export type {
  TypographySnap,
  TypographyUsage,
  TypographySnapResult,
  TypographyKind,
  TypographyOverrideValue,
  TypographyOverridesInput,
} from './phase3-content/token-snap-typography'

// Phase 3 -- alias builder (selector-grouped alias hierarchy used by the walker emitter)
export { buildAliasMap } from './phase3-content/alias-builder'
export type {
  AliasEntry,
  AliasBinding,
  AliasCategory,
  AliasBuilderInput,
  AliasBuilderResult,
} from './phase3-content/alias-builder'

// Phase 3 -- Figma variable injection (single-mode) used by the walker emitter
export { buildInjectAliasesScript } from './phase3-content/inject-aliases'
export type { InjectAliasesResult } from './phase3-content/inject-aliases'

// Shared -- manifests
export { loadSystemTokensFromManifest } from './shared/system-tokens-manifest'
export type { SystemTokenEntry } from './shared/system-tokens-manifest'
export { loadTextStylesFromManifest } from './shared/text-styles-manifest'
export type { TextStyleEntry } from './shared/text-styles-manifest'
export type {
  SystemTokenManifestEntry,
  TextStyleManifestEntry,
  SystemTokenType,
} from './shared/manifest-types'

// Shared -- parser primitives
export type { ParsedHtml, ParsedCss, TokenMapping } from './shared/types'
