/**
 * @file Component token type definitions for design system generation
 * @module types/component-tokens
 * @category type
 */

/**
 * Component Tokens — Layer 2
 *
 * Generated per-selected-component in Step 5.
 * Each component defines its own token spec with 4 buckets (M3 pattern).
 * All values reference system tokens or are static defaults.
 *
 * Also includes Step 2B alias types for Figma variable aliases
 * (component-level tokens that point to system tokens).
 */

import type { TokenValue, SystemTokenMap } from './system-tokens'

// ─── Step 2B: Component Token Aliases ─────────────────────────

/**
 * A component-level alias token that points to a system token.
 * Used in Step 2B to create Figma variable aliases (VARIABLE_ALIAS).
 *
 * Example: { name: "button/primary/filled/fill", aliasOf: "color/primary", resolvedType: "COLOR" }
 */
export interface ComponentAliasToken {
  /** Figma variable name with component prefix, e.g. "button/primary/filled/fill" */
  name: string
  /** System token name this alias points to (with category prefix), e.g. "color/primary" */
  aliasOf: string
  /** Figma resolved type for the variable */
  resolvedType: 'COLOR' | 'FLOAT' | 'STRING'
  /** Figma variable scopes limiting where the token can be used */
  scopes: string[]
}

export interface ResolvedComponentAliasToken extends ComponentAliasToken {
  componentKey: string
  source: 'colorVariant' | 'state' | 'size' | 'shape'
}

export interface ComponentTextStyleDefinition {
  name: string
  componentKey: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  lineHeight: number
  letterSpacing: number
  textCase?: string
}

export interface ComponentAliasFailure {
  componentKey: string
  reason: string
  detail?: string
}

export interface ComponentAliasAudit {
  componentKey: string
  color: string
  variant: string
  property: string
  role: string
  aliasName?: string
  strategy: 'dynamic' | 'fallback' | 'refined'
  reason: string
  token: string
  previousToken?: string
}

export interface ComponentAliasBuildResult {
  tokens: ResolvedComponentAliasToken[]
  textStyles: ComponentTextStyleDefinition[]
  failures: ComponentAliasFailure[]
  audits: ComponentAliasAudit[]
}

export interface ComponentAliasMapReference {
  role?: string
  token?: string
  sameAs?: string
}

export interface ComponentAliasMap {
  _metadata?: {
    type?: string
    description?: string
    lastUpdated?: string
    status?: string
  }
  componentId: string
  sourceOfTruth?: Record<string, string>
  collection?: {
    name: string
    category?: string
  }
  naming: {
    componentPrefix: string
    patterns: {
      colorAlias: string
      stateAlias: string
      sizeAlias: string
      shapeAlias: string
      textStyleAlias: string
    }
  }
  roleResolver: {
    description?: string
    colorFamilies: Record<string, string>
    toneRoles: Record<string, Record<string, string>>
    foregroundRoles: Record<string, Record<string, string>>
    variantToToneRole: Record<string, string>
  }
  aliasTemplates: {
    colorVariant: Record<string, Record<string, ComponentAliasMapReference>>
    states: Record<string, {
      all?: Record<string, ComponentAliasMapReference>
    } & Record<string, Record<string, ComponentAliasMapReference> | undefined>>
  }
  sizeMappings: Record<string, {
    'padding-h': string
    'padding-v': string
    gap: string
    height: string
    textStyle: string
  }>
  shapeMappings: Record<string, string>
  textStyles: Record<string, {
    fontFamily: string
    fontSize: string
    fontWeight: string
    lineHeight: string
    letterSpacing: string
    textCase?: string
  }>
  validation?: {
    requiredSystemTokens?: string[]
    failOnMissing?: boolean
    failOnUnresolvedRole?: boolean
  }
  openQuestions?: string[]
}

/**
 * Anatomy JSON file structure (as read from Library/Component Anatomy/).
 */
export interface ComponentAnatomy {
  _metadata?: { type: string; description: string }
  componentId: string
  name: string
  description?: string
  variants: Record<string, {
    description?: string
    default: string
    values: string[]
  }>
  states: string[]
  slots: Array<{
    name: string
    type: string
    required: boolean
    position: string
    description?: string
  }>
  anatomy: {
    root: { element: string; role?: string; description?: string }
    parts: string[]
  }
}

/** Map of all resolved variable IDs: token name → Figma VariableID */
export type TokenRegistry = Map<string, string>

/** Token map organized by M3 category buckets */
export interface ComponentTokenMap {
  /** Layout: shape, padding, spacing, touch target */
  base: Record<string, TokenValue>
  /** Colors: container, label, state-layer, disabled, ripple */
  color: Record<string, TokenValue>
  /** Typography: font, size, weight, tracking */
  typography: Record<string, TokenValue>
  /** Density: height at different scale levels */
  density: Record<string, TokenValue>
}

/** Function signature each component token spec exports */
export type ComponentTokenFactory = (sys: SystemTokenMap) => ComponentTokenMap

/** Registry entry mapping component key → factory */
export interface ComponentTokenRegistry {
  [componentKey: string]: ComponentTokenFactory
}

/**
 * Flatten a ComponentTokenMap into a single flat record.
 * Used when merging into DesignVariableMap.
 */
export function flattenComponentTokens(tokens: ComponentTokenMap): Record<string, TokenValue> {
  return {
    ...tokens.base,
    ...tokens.color,
    ...tokens.typography,
    ...tokens.density,
  }
}

/**
 * Build component tokens for selected components.
 * Merges all selected component token maps into one flat record.
 */
export function buildComponentTokens(
  sys: SystemTokenMap,
  selectedKeys: string[],
  registry: ComponentTokenRegistry,
): Record<string, TokenValue> {
  const merged: Record<string, TokenValue> = {}

  for (const key of selectedKeys) {
    const factory = registry[key]
    if (!factory) continue
    const tokens = factory(sys)
    Object.assign(merged, flattenComponentTokens(tokens))
  }

  return merged
}
