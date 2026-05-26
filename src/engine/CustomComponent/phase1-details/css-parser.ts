/**
 * @file CSS paste parser — wraps postcss, returns rule list + detected state selectors
 * @module engine/custom-component/css-parser
 * @category engine
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change P1 — real postcss parsing; returns rules + detected state pseudo-classes
 */

import postcss, { type Root } from 'postcss'
import type { ParsedCss } from '../shared/types'

export interface CssRule {
  readonly selector: string
  readonly declarations: readonly { readonly property: string; readonly value: string }[]
}

export interface CssParseSuccess {
  readonly ok: true
  readonly parsed: ParsedCss
  readonly root: Root
  readonly rules: readonly CssRule[]
  readonly detectedStates: readonly string[]
}

export interface CssParseFailure {
  readonly ok: false
  readonly error: string
}

export type CssParseResult = CssParseSuccess | CssParseFailure

const STATE_PSEUDO_PATTERN =
  /:(hover|focus|focus-visible|focus-within|active|disabled|checked|selected|visited|target|has)\b/g

function extractStates(selectors: readonly string[]): readonly string[] {
  const found = new Set<string>()
  for (const selector of selectors) {
    let match: RegExpExecArray | null
    STATE_PSEUDO_PATTERN.lastIndex = 0
    while ((match = STATE_PSEUDO_PATTERN.exec(selector)) !== null) {
      found.add(match[1])
    }
  }
  return Array.from(found).sort()
}

export function parseCss(raw: string): CssParseResult {
  const trimmed = raw.trim()
  if (trimmed.length === 0) {
    return { ok: false, error: 'CSS is empty.' }
  }

  try {
    const root = postcss.parse(trimmed)
    const rules: CssRule[] = []
    const selectors: string[] = []

    root.walkRules((rule) => {
      const declarations = rule.nodes
        .filter((node): node is import('postcss').Declaration => node.type === 'decl')
        .map((decl) => ({ property: decl.prop, value: decl.value }))

      rules.push({ selector: rule.selector, declarations })
      selectors.push(rule.selector)
    })

    if (rules.length === 0) {
      return { ok: false, error: 'No CSS rules detected.' }
    }

    return {
      ok: true,
      parsed: { raw: trimmed },
      root,
      rules,
      detectedStates: extractStates(selectors),
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to parse CSS.',
    }
  }
}
