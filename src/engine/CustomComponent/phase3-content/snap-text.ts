/**
 * @file snap-text -- pure function. Scans CSS for text-affecting rules and groups them by
 *       font signature (family + size + weight + line-height + letter-spacing). Each unique
 *       signature becomes a TextSnap with the list of selectors that produce it; the Builder
 *       phase Text Style tab uses this to let the user pick a Figma text style per signature
 *       (bulk) or per usage (expand).
 * @module engine/custom-component/phase3-content/snap-text
 * @category engine
 * @last-updated 2026-05-17T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 -- CSS-based signature grouping with bulk + per-usage keys
 * @depends ../../../../node_modules/postcss
 */

import postcss, { type Declaration, type Rule } from 'postcss'

const TEXT_PROPERTIES = [
  'font-family',
  'font-size',
  'font-weight',
  'line-height',
  'letter-spacing',
] as const

type TextProperty = (typeof TEXT_PROPERTIES)[number]

const TEXT_PROPERTY_SET = new Set<string>(TEXT_PROPERTIES)

export interface TextSignature {
  readonly fontFamily: string | null
  readonly fontSize: string | null
  readonly fontWeight: string | null
  readonly lineHeight: string | null
  readonly letterSpacing: string | null
}

export interface TextUsage {
  readonly selector: string
  readonly usageKey: string
}

export interface TextSnap {
  readonly signatureKey: string
  readonly signature: TextSignature
  readonly usages: readonly TextUsage[]
  readonly occurrences: number
}

function emptySignature(): TextSignature {
  return {
    fontFamily: null,
    fontSize: null,
    fontWeight: null,
    lineHeight: null,
    letterSpacing: null,
  }
}

function declToSignature(rule: Rule): TextSignature | null {
  let touched = false
  const sig: {
    fontFamily: string | null
    fontSize: string | null
    fontWeight: string | null
    lineHeight: string | null
    letterSpacing: string | null
  } = { ...emptySignature() }
  rule.walkDecls((decl: Declaration) => {
    const prop = decl.prop.toLowerCase()
    if (!TEXT_PROPERTY_SET.has(prop)) return
    touched = true
    const value = decl.value.trim()
    switch (prop as TextProperty) {
      case 'font-family':
        sig.fontFamily = value
        break
      case 'font-size':
        sig.fontSize = value
        break
      case 'font-weight':
        sig.fontWeight = value
        break
      case 'line-height':
        sig.lineHeight = value
        break
      case 'letter-spacing':
        sig.letterSpacing = value
        break
    }
  })
  if (!touched) return null
  return sig
}

function signatureKeyFor(sig: TextSignature): string {
  return [
    sig.fontFamily ?? '*',
    sig.fontSize ?? '*',
    sig.fontWeight ?? '*',
    sig.lineHeight ?? '*',
    sig.letterSpacing ?? '*',
  ].join('|')
}

function splitSelectorList(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

/**
 * Extract text snaps from raw CSS. Each rule that declares at least one text-related property
 * contributes one usage per compound selector in its selector list. Usages are grouped by
 * canonical signature key; signatures with the most occurrences sort first.
 *
 * `usageKey` is selector-scoped so the per-usage override map keeps unique entries even when
 * two selectors land on the same signature.
 */
export function snapTextInCss(css: string): readonly TextSnap[] {
  const trimmed = css.trim()
  if (trimmed.length === 0) return []

  let root: postcss.Root
  try {
    root = postcss.parse(trimmed)
  } catch {
    return []
  }

  const groups = new Map<string, { signature: TextSignature; usages: TextUsage[] }>()

  root.walkRules((rule: Rule) => {
    const sig = declToSignature(rule)
    if (sig === null) return
    const key = signatureKeyFor(sig)
    const compounds = splitSelectorList(rule.selector)
    for (const compound of compounds) {
      const usage: TextUsage = {
        selector: compound,
        usageKey: `${key}@${compound}`,
      }
      const existing = groups.get(key)
      if (existing === undefined) {
        groups.set(key, { signature: sig, usages: [usage] })
      } else {
        existing.usages.push(usage)
      }
    }
  })

  const snaps: TextSnap[] = []
  for (const [key, { signature, usages }] of groups.entries()) {
    snaps.push({
      signatureKey: key,
      signature,
      usages,
      occurrences: usages.length,
    })
  }
  snaps.sort((a, b) => {
    if (b.occurrences !== a.occurrences) return b.occurrences - a.occurrences
    return a.signatureKey.localeCompare(b.signatureKey)
  })

  return snaps
}
