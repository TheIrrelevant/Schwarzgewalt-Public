/**
 * @file extract-figma-objects -- pure function. Reads the component CSS, finds every state
 *       pseudo-class branch (`:hover`, `:focus`, `:active`, ...), and produces a `FigmaObject`
 *       list. The base state (stateKey=null) is always first; one additional FigmaObject is
 *       emitted per detected state. Each non-base FigmaObject carries an `overrideCss` string
 *       that, when injected into the preview iframe AFTER the base CSS, forces every styled
 *       node into that state's appearance via stripped-pseudo duplicate rules with `!important`.
 *
 *       Consumed by the walker pipeline: capture-walker-snapshot passes the FigmaObject list
 *       to the iframe; the walker re-walks the DOM once per state with the override applied;
 *       figma-emitter assembles a `componentSet` with one variant per state.
 *
 * @module engine/custom-component/phase2-builder/extract-figma-objects
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 step B v1 -- state extraction + overrideCss generation for multi-variant
 *              walker capture. Pure / deterministic / postcss-driven.
 */

import postcss, { type Declaration, type Rule } from 'postcss'

export interface FigmaObject {
  /** null = Base (default) variant; otherwise the bare pseudo-class name (e.g. `hover`). */
  readonly stateKey: string | null
  /** Display label for the variant (`State=Base`, `State=Hover`, ...). */
  readonly friendlyLabel: string
  /** Additional CSS to inject after base; null for the base variant. */
  readonly overrideCss: string | null
}

/**
 * Pseudo-classes that count as visual state branches. Matches css-parser's STATE_PSEUDO_PATTERN
 * so the two stay in lock-step.
 */
const STATE_PSEUDO_NAMES = [
  'hover',
  'focus',
  'focus-visible',
  'focus-within',
  'active',
  'disabled',
  'checked',
  'selected',
  'visited',
  'target',
  'has',
] as const

type StateName = typeof STATE_PSEUDO_NAMES[number]

const STATE_PSEUDO_SET: ReadonlySet<string> = new Set(STATE_PSEUDO_NAMES)

const PSEUDO_RE = /:([a-z-]+)(?:\([^)]*\))?/g

interface SelectorParts {
  /** The state pseudo-classes referenced in this selector (deduplicated, lowercase). */
  readonly states: ReadonlySet<string>
  /** Selector with every state pseudo-class removed (`:hover` -> ``, `:not(:disabled)` kept). */
  readonly stripped: string
}

/**
 * Parse a single comma-less selector. Returns the set of state pseudo-class names referenced
 * (e.g. `.btn:hover .icon` -> `{ hover }`) and the same selector with those pseudos stripped.
 *
 * Pseudo-classes with parameter lists (`:not(...)`, `:nth-child(...)`) are left alone because
 * they're structural, not state.
 */
function parseSelector(selector: string): SelectorParts {
  const states = new Set<string>()
  const stripped = selector.replace(PSEUDO_RE, (match, name: string) => {
    const lower = name.toLowerCase()
    if (STATE_PSEUDO_SET.has(lower) && !match.includes('(')) {
      states.add(lower)
      return ''
    }
    return match
  })
  return { states, stripped }
}

function splitSelectorList(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

function capitalize(s: string): string {
  if (s.length === 0) return s
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function friendlyLabelFor(stateName: string): string {
  return stateName
    .split('-')
    .map(capitalize)
    .join('-')
}

/**
 * Build the overrideCss string for a single state. Walks every rule whose selector list contains
 * a compound selector that references the target state. For each such compound selector, emit a
 * duplicate rule whose selector is the stripped form (state pseudo removed) and whose
 * declarations are mirror copies marked `!important`.
 *
 * Important-ifying ensures the override beats both the base cascade and any later author rules.
 * It does NOT preserve `!important` ordering across multiple states because state-A and state-B
 * are never injected together (capture is one state at a time).
 */
function buildOverrideCss(root: postcss.Root, targetState: StateName): string | null {
  const lines: string[] = []
  let hasContent = false

  root.walkRules((rule: Rule) => {
    const compounds = splitSelectorList(rule.selector)
    const matchedStripped: string[] = []
    for (const compound of compounds) {
      const parts = parseSelector(compound)
      if (parts.states.has(targetState)) {
        // Skip compounds that combine multiple state pseudos with the target -- v1 only emits
        // single-state overrides so we don't accidentally fire ":hover:active" rules from a
        // plain hover capture.
        if (parts.states.size === 1) {
          const cleaned = parts.stripped.replace(/\s+/g, ' ').trim()
          if (cleaned.length > 0) {
            matchedStripped.push(cleaned)
          }
        }
      }
    }
    if (matchedStripped.length === 0) return

    const declarations: string[] = []
    rule.walkDecls((decl: Declaration) => {
      // Always append `!important` -- postcss strips the token from `decl.value` and tracks it
      // separately via `decl.important`, so reading the value alone never preserves the flag.
      // The override block always needs the highest priority regardless of source flagging.
      declarations.push(`  ${decl.prop}: ${decl.value} !important;`)
    })
    if (declarations.length === 0) return

    lines.push(`${matchedStripped.join(', ')} {`)
    for (const declLine of declarations) lines.push(declLine)
    lines.push('}')
    hasContent = true
  })

  return hasContent ? lines.join('\n') : null
}

/**
 * Scan the CSS for state pseudo-classes referenced anywhere, in declaration order. Returns the
 * deduplicated lowercase list sorted alphabetically so the FigmaObject list is deterministic
 * for identical input.
 */
function detectStates(root: postcss.Root): readonly StateName[] {
  const found = new Set<string>()
  root.walkRules((rule: Rule) => {
    for (const compound of splitSelectorList(rule.selector)) {
      const parts = parseSelector(compound)
      for (const state of parts.states) {
        found.add(state)
      }
    }
  })
  return Array.from(found)
    .filter((s): s is StateName => STATE_PSEUDO_SET.has(s))
    .sort()
}

// ---------------------------------------------------------------------------
// :has(...) variant detection (e.g. `.parent:has(.radio1:checked) ~ .knob`)
// Variant key = the FIRST .className inside :has() whose inner content references
// at least one state pseudo (:checked, :hover, etc.). Common pattern for component
// libraries that drive state from a sibling/descendant input.
// ---------------------------------------------------------------------------
const HAS_PREDICATE_RE = /:has\(([^()]*?)\)/g
const INNER_CLASS_RE = /\.([A-Za-z_][\w-]*)/
const INNER_STATE_RE = /:([a-z-]+)(?!\()/

function extractHasVariantKeyFromCompound(compound: string): string | null {
  HAS_PREDICATE_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = HAS_PREDICATE_RE.exec(compound)) !== null) {
    const inner = m[1]
    const stateMatch = inner.match(INNER_STATE_RE)
    if (stateMatch === null) continue
    const stateName = stateMatch[1].toLowerCase()
    if (!STATE_PSEUDO_SET.has(stateName)) continue
    const classMatch = inner.match(INNER_CLASS_RE)
    if (classMatch === null) continue
    return classMatch[1]
  }
  return null
}

function detectHasVariants(root: postcss.Root): readonly string[] {
  const found = new Set<string>()
  root.walkRules((rule: Rule) => {
    for (const compound of splitSelectorList(rule.selector)) {
      const key = extractHasVariantKeyFromCompound(compound)
      if (key !== null) found.add(key)
    }
  })
  return Array.from(found).sort()
}

function buildHasOverrideCss(root: postcss.Root, variantKey: string): string | null {
  const lines: string[] = []
  let hasContent = false
  root.walkRules((rule: Rule) => {
    const matchedStripped: string[] = []
    for (const compound of splitSelectorList(rule.selector)) {
      const key = extractHasVariantKeyFromCompound(compound)
      if (key !== variantKey) continue
      // Strip the :has(...) predicate that anchors on this variant; leave other parts alone.
      const stripped = compound
        .replace(HAS_PREDICATE_RE, (match, inner: string) => {
          const stateMatch = inner.match(INNER_STATE_RE)
          if (stateMatch === null) return match
          const stateName = stateMatch[1].toLowerCase()
          if (!STATE_PSEUDO_SET.has(stateName)) return match
          const classMatch = inner.match(INNER_CLASS_RE)
          if (classMatch === null || classMatch[1] !== variantKey) return match
          return ''
        })
        .replace(/\s+/g, ' ')
        .trim()
      if (stripped.length > 0) matchedStripped.push(stripped)
    }
    if (matchedStripped.length === 0) return

    const declarations: string[] = []
    rule.walkDecls((decl: Declaration) => {
      declarations.push(`  ${decl.prop}: ${decl.value} !important;`)
    })
    if (declarations.length === 0) return

    lines.push(`${matchedStripped.join(', ')} {`)
    for (const declLine of declarations) lines.push(declLine)
    lines.push('}')
    hasContent = true
  })
  return hasContent ? lines.join('\n') : null
}

/**
 * Extract the FigmaObject list from raw CSS. Always returns at least the Base variant.
 *
 * Variant sources (combined, deduplicated by stateKey):
 *   1. Bare pseudo-class states: `.btn:hover`, `.input:checked`, etc.
 *   2. `:has(.X:state)` predicates -- variant key is the inner class name (e.g. `.radio1`).
 *      Common in component libraries that drive sibling/descendant state via :has().
 *
 * Returns just `[Base]` only when the CSS fails to parse.
 */
export function extractFigmaObjects(css: string): readonly FigmaObject[] {
  const trimmed = css.trim()
  const base: FigmaObject = { stateKey: null, friendlyLabel: 'Base', overrideCss: null }
  if (trimmed.length === 0) return [base]

  let root: postcss.Root
  try {
    root = postcss.parse(trimmed)
  } catch {
    return [base]
  }

  const variants: FigmaObject[] = []

  // 1. Bare pseudo-class states.
  const states = detectStates(root)
  for (const state of states) {
    const overrideCss = buildOverrideCss(root, state)
    if (overrideCss === null) continue
    variants.push({
      stateKey: state,
      friendlyLabel: friendlyLabelFor(state),
      overrideCss,
    })
  }

  // 2. :has(.X:state) variants -- one variant per unique inner class name.
  const hasVariants = detectHasVariants(root)
  for (const variantKey of hasVariants) {
    const overrideCss = buildHasOverrideCss(root, variantKey)
    if (overrideCss === null) continue
    variants.push({
      stateKey: variantKey,
      friendlyLabel: friendlyLabelFor(variantKey),
      overrideCss,
    })
  }

  return [base, ...variants]
}
