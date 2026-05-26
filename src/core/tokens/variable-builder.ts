/**
 * @file Figma variable builder translating flat tokens into design variables
 * @module core/tokens/variable-builder
 * @category core
 *
 * Variable Builder — Converts system + component tokens to DesignVariableMap
 *
 * Bridges the token engine (Layer 1 + Layer 2) with design tool variable injection.
 * Auto-detects value type (color, string, number) for each token.
 * Filters out tokens that are not usable in design tools.
 * @last-updated 2026-03-06T16:05:19Z
 * @last-model gpt-5-codex
 * @last-change edited
 * @last-updated 2026-03-06T16:43:33Z
 * @last-model gpt-5-codex
 * @last-change edited
 */

import type { DesignVariableMap } from '../../types/variables'
import type { TokenValue, SystemTokenMap, ShadowCompositeValue } from '../../types/system-tokens'

// ─── Types ───────────────────────────────────────────────────

export type TokenCategory =
  | 'color'
  | 'typography'
  | 'spacing'
  | 'shape'
  | 'grid'
  | 'sizing'
  | 'border'
  | 'opacity'
  | 'elevation'
  | 'width'
  | 'icon'
  | 'a11y'
  | 'dataViz'

export interface VariableTranslationIssue {
  token: string
  reason: string
  value: unknown
}

export interface VariableTranslationReport {
  total: number
  accepted: number
  rejected: number
  byType: {
    color: number
    string: number
    number: number
    shadow: number
  }
  byCategory: Record<TokenCategory, number>
}

export interface VariableTranslationResult {
  variables: DesignVariableMap
  acceptedTokens: string[]
  rejectedTokens: VariableTranslationIssue[]
  report: VariableTranslationReport
}

export type DesignVariableType = 'color' | 'string' | 'number' | 'shadow'

// ─── Design Tool Usability ────────────────────────────────────────

/**
 * Check if a token is NOT usable in design tools.
 * Returns rejection reason or null if token is usable.
 */
function getNonUsableReason(name: string): string | null {
  // A11y metrics (NOT focus-ring-color which is a usable color)
  if (name === 'contrast-min-text') return 'WCAG contrast ratio — not a visual property'
  return null
}

/**
 * Classify an accepted token into a design category.
 */
export function classifyToken(name: string, varType: DesignVariableType): TokenCategory {
  if (varType === 'shadow') {
    return 'elevation'
  }
  if (varType === 'color') {
    if (name.startsWith('data-color-') || name.startsWith('chart-')) return 'dataViz'
    return 'color'
  }
  if (name.startsWith('font-') || name.startsWith('line-height-') || name.startsWith('letter-spacing-')) return 'typography'
  if (name.startsWith('space-')) return 'spacing'
  if (name.startsWith('corner-')) return 'shape'
  if (name.startsWith('breakpoint-') || name.startsWith('container-') || name.startsWith('device-') || name.startsWith('grid-')) return 'grid'
  if (name.startsWith('size-')) return 'sizing'
  if (name.startsWith('border-width-')) return 'border'
  if (name.startsWith('opacity-')) return 'opacity'
  if (name.startsWith('shadow-')) return 'elevation'
  if (name.startsWith('width-') || name.startsWith('frame-width-')) return 'width'
  if (name.startsWith('icon-')) return 'icon'
  if (name === 'focus-ring-color') return 'a11y'
  return 'color' // fallback for misc color-like tokens
}

// ─── Type Detection ──────────────────────────────────────────

/**
 * Check if a string value is a valid design tool color format.
 *
 * Figma variable API accepts:
 * - Hex colors: #RGB, #RRGGBB, #RRGGBBAA
 * - Literal 'transparent'
 *
 * REJECTS:
 * - rgba() / rgb() — CSS syntax not supported by Figma variables
 * - hsla() / hsl() — CSS syntax not supported by Figma variables
 *
 * These CSS color formats are valid for code generation but will break
 * Figma variable API. All colors must be converted to hex
 * before injection into Figma.
 */
function isColorString(value: string): boolean {
  const v = value.trim()
  if (v === 'transparent') return true
  // Accept #RGB (3 digits), #RRGGBB (6 digits), #RRGGBBAA (8 digits)
  if (/^#[0-9A-Fa-f]{3}$/.test(v)) return true  // #RGB
  if (/^#[0-9A-Fa-f]{6}$/.test(v)) return true  // #RRGGBB
  if (/^#[0-9A-Fa-f]{8}$/.test(v)) return true  // #RRGGBBAA
  // REJECT all CSS color functions (rgba, rgb, hsla, hsl)
  return false
}

/** Check if a value is a W3C DTCG shadow composite object */
function isShadowComposite(value: unknown): value is ShadowCompositeValue {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return typeof v.blur === 'number' && typeof v.offsetX === 'number'
}

/** Detect design variable type from token value */
function detectDesignType(value: TokenValue, name?: string): DesignVariableType {
  // Font-weight tokens must be strings for Figma's fontWeight property
  if (name && name.startsWith('font-weight-')) return 'string'
  if (isShadowComposite(value)) return 'shadow'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'string') {
    if (isColorString(value)) return 'color'
    return 'string'
  }
  return 'string'
}

// ─── Translator ──────────────────────────────────────────────

const EMPTY_CATEGORIES: Record<TokenCategory, number> = {
  color: 0, typography: 0, spacing: 0, shape: 0, grid: 0, sizing: 0,
  border: 0, opacity: 0, elevation: 0, width: 0, icon: 0, a11y: 0, dataViz: 0,
}

/** Convert a flat token map to DesignVariableMap with audit report. */
export function translateTokensForDesign(
  tokens: Record<string, unknown>,
): VariableTranslationResult {
  const vars: DesignVariableMap = {}
  const acceptedTokens: string[] = []
  const rejectedTokens: VariableTranslationIssue[] = []
  let colorCount = 0
  let stringCount = 0
  let numberCount = 0
  let shadowCount = 0
  const byCategory = { ...EMPTY_CATEGORIES }

  for (const [name, value] of Object.entries(tokens)) {
    // 1. Type validation
    if (typeof value === 'number' && !Number.isFinite(value)) {
      rejectedTokens.push({
        token: name,
        reason: 'Non-finite number is not supported',
        value,
      })
      continue
    }

    // Preserve shadow composites as DTCG shadow tokens.
    if (isShadowComposite(value)) {
      shadowCount += 1
      const category = classifyToken(name, 'shadow')
      byCategory[category] += 1
      vars[name] = {
        $type: 'shadow',
        $value: value,
        $extensions: { schwarzgewalt: { category } },
      }
      acceptedTokens.push(name)
      continue
    }

    if (typeof value !== 'string' && typeof value !== 'number') {
      rejectedTokens.push({
        token: name,
        reason: `Unsupported token value type: ${typeof value}`,
        value,
      })
      continue
    }

    // 2. Design tool usability check
    const nonUsableReason = getNonUsableReason(name)
    if (nonUsableReason) {
      rejectedTokens.push({ token: name, reason: nonUsableReason, value })
      continue
    }

    // 3. Accept + classify
    const varType = detectDesignType(value as TokenValue, name)
    if (varType === 'color') colorCount += 1
    if (varType === 'string') stringCount += 1
    if (varType === 'number') numberCount += 1
    if (varType === 'shadow') shadowCount += 1

    const category = classifyToken(name, varType)
    byCategory[category] += 1

    // Font-weight values must be stored as strings for Figma fontWeight property
    const varValue = (varType === 'string' && typeof value === 'number') ? String(value) : value

    vars[name] = {
      $type: varType,
      $value: varValue,
      $extensions: { schwarzgewalt: { category } },
    }
    acceptedTokens.push(name)
  }

  return {
    variables: vars,
    acceptedTokens,
    rejectedTokens,
    report: {
      total: Object.keys(tokens).length,
      accepted: acceptedTokens.length,
      rejected: rejectedTokens.length,
      byType: { color: colorCount, string: stringCount, number: numberCount, shadow: shadowCount },
      byCategory,
    },
  }
}

// ─── Public API ──────────────────────────────────────────────

/**
 * Build DesignVariableMap from system tokens + component tokens.
 * System tokens are injected first, component tokens on top.
 */
export function buildDesignVariables(
  systemTokens: SystemTokenMap,
  componentTokens?: Record<string, TokenValue>,
): DesignVariableMap {
  const merged: Record<string, TokenValue> = { ...systemTokens }

  if (componentTokens) {
    Object.assign(merged, componentTokens)
  }

  return translateTokensForDesign(merged).variables
}

/**
 * Essential token keys referenced by operations-builder.ts ($variable refs).
 * Kept as documentation — injection no longer filters by this list.
 */
export const DESIGN_ESSENTIAL_KEYS = [
  'background',
  'foreground',
  'outline',
  'primary-500',
  'secondary-500',
  'accent-500',
  'error-500',
  'success-500',
  'warning-500',
  'corner-sm',
  'corner-md',
  'corner-lg',
  'corner-xl',
  'font-heading',
  'font-body',
] as const

/**
 * Translate ALL system tokens for design tool variable injection.
 * Non-usable tokens (elevation, breakpoints, containers, grid) are rejected.
 * Accepted tokens are categorized (color, typography, spacing, shape, etc.).
 */
export function buildDesignTranslation(
  systemTokens: SystemTokenMap,
): VariableTranslationResult {
  return translateTokensForDesign(systemTokens)
}

/** Serialize DesignVariableMap to a human-readable audit report */
export function serializeVariablesToPrompt(
  variables: DesignVariableMap,
  rejectedTokens: VariableTranslationIssue[] = [],
  report?: VariableTranslationReport,
): string {
  const tokenCount = Object.keys(variables).length
  const json = JSON.stringify(variables, null, 2)

  const rejected = rejectedTokens.length === 0
    ? 'No rejected tokens.'
    : rejectedTokens
      .map(t => `- \`${t.token}\`: ${t.reason}`)
      .join('\n')

  const categoryBreakdown = report
    ? Object.entries(report.byCategory)
      .filter(([, count]) => count > 0)
      .map(([cat, count]) => `- **${cat}**: ${count}`)
      .join('\n')
    : ''

  return [
    `Inject ${tokenCount} design tokens via set_variables:`,
    '',
    '```json',
    json,
    '```',
    '',
    '### Injection Audit',
    '',
    `**Accepted:** ${tokenCount} | **Rejected:** ${rejectedTokens.length}`,
    '',
    categoryBreakdown ? `**By category:**\n${categoryBreakdown}` : '',
    '',
    rejectedTokens.length > 0 ? `**Rejected tokens:**\n${rejected}` : '',
  ].filter(Boolean).join('\n')
}
