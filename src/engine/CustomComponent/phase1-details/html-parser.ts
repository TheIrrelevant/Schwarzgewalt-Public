/**
 * @file HTML paste parser — wraps node-html-parser, returns normalized AST
 * @module engine/custom-component/html-parser
 * @category engine
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change P1 — real parsing via node-html-parser; returns ParseResult discriminated union
 */

import { parse, NodeType, type HTMLElement } from 'node-html-parser'
import type { ParsedHtml } from '../shared/types'

export interface HtmlParseSuccess {
  readonly ok: true
  readonly parsed: ParsedHtml
  readonly root: HTMLElement
}

export interface HtmlParseFailure {
  readonly ok: false
  readonly error: string
}

export type HtmlParseResult = HtmlParseSuccess | HtmlParseFailure

export function parseHtml(raw: string): HtmlParseResult {
  const trimmed = raw.trim()
  if (trimmed.length === 0) {
    return { ok: false, error: 'HTML is empty.' }
  }

  try {
    const root = parse(trimmed, {
      lowerCaseTagName: false,
      comment: false,
      voidTag: { closingSlash: true, tags: [] },
    })

    if (root.childNodes.length === 0) {
      return { ok: false, error: 'No HTML elements detected.' }
    }

    const elementChildren = root.childNodes.filter(
      (node) => node.nodeType === NodeType.ELEMENT_NODE,
    )
    if (elementChildren.length === 0) {
      return { ok: false, error: 'HTML contains no elements — only text or comments.' }
    }

    return {
      ok: true,
      parsed: { raw: trimmed },
      root,
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to parse HTML.',
    }
  }
}
