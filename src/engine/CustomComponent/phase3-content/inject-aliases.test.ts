/**
 * @file Tests for inject-aliases — script string generation, JSON serialisation, token-name
 *       mapping, and structural correctness of the generated Figma plugin code.
 * @module engine/custom-component/phase3-content/inject-aliases.test
 * @category test
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 — initial coverage for Faz 2
 */

import { describe, it, expect } from 'vitest'
import { buildInjectAliasesScript } from './inject-aliases'
import type { AliasEntry } from './alias-builder'

const COLOR_ALIAS: AliasEntry = {
  name: 'knob-background',
  category: 'Color',
  figmaPath: 'CustomComponents/Radio/Color/knob-background',
  resolvedType: 'COLOR',
  primitiveTokenName: 'primary-100',
  literalValue: '#cfc9bd',
  bindings: [{ selector: '.knob', property: 'background', matchIndex: 0 }],
}

const NUMERIC_ALIAS: AliasEntry = {
  name: 'knob-size',
  category: 'Size',
  figmaPath: 'CustomComponents/Radio/Size/knob-size',
  resolvedType: 'FLOAT',
  primitiveTokenName: null,
  literalValue: 320,
  bindings: [
    { selector: '.knob', property: 'width', matchIndex: 0 },
    { selector: '.knob', property: 'height', matchIndex: 0 },
  ],
}

describe('buildInjectAliasesScript — output shape', () => {
  it('returns a non-empty script string', () => {
    const script = buildInjectAliasesScript([COLOR_ALIAS, NUMERIC_ALIAS])
    expect(script.length).toBeGreaterThan(100)
  })

  it('embeds aliases as a JSON literal', () => {
    const script = buildInjectAliasesScript([COLOR_ALIAS])
    expect(script).toContain('const ALIASES =')
    expect(script).toContain('"figmaPath":"CustomComponents/Radio/Color/knob-background"')
  })

  it('returns json.safe envelope at the end', () => {
    const script = buildInjectAliasesScript([COLOR_ALIAS])
    expect(script).toContain('json.safe')
    expect(script).toContain('aliasesCreated')
    expect(script).toContain('aliasesReused')
    expect(script).toContain('missedPrimitives')
  })
})

describe('buildInjectAliasesScript — token name mapping', () => {
  it('maps manifest token names to Figma paths', () => {
    // `primary-100` maps to `color/primary/100` via mapSystemTokenNameToFigmaPath.
    const script = buildInjectAliasesScript([COLOR_ALIAS])
    expect(script).toContain('"primitiveTokenName":"color/primary/100"')
  })

  it('leaves null primitives untouched', () => {
    const script = buildInjectAliasesScript([NUMERIC_ALIAS])
    expect(script).toContain('"primitiveTokenName":null')
  })
})

describe('buildInjectAliasesScript — script logic snapshots', () => {
  it('uses getLocalVariables for both COLOR and FLOAT', () => {
    const script = buildInjectAliasesScript([COLOR_ALIAS, NUMERIC_ALIAS])
    expect(script).toContain("getLocalVariables('COLOR')")
    expect(script).toContain("getLocalVariables('FLOAT')")
  })

  it('creates VARIABLE_ALIAS when primitive present, literal otherwise', () => {
    const script = buildInjectAliasesScript([COLOR_ALIAS])
    expect(script).toContain("type: 'VARIABLE_ALIAS'")
    expect(script).toContain('hexToRgb')
  })

  it('handles empty alias list without crashing the generator', () => {
    const script = buildInjectAliasesScript([])
    expect(script).toContain('const ALIASES = []')
  })
})
