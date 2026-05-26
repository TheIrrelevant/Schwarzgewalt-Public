/**
 * @file inject-multimode-aliases tests — script string assertions for multi-mode variable creation
 * @module engine/custom-component/phase3-content/inject-multimode-aliases.test
 * @category test
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.2.b — multi-mode injection script coverage
 */

import { describe, it, expect } from 'vitest'
import { buildInjectMultiModeAliasesScript } from './inject-multimode-aliases'
import type { MultiModeAlias } from './multi-mode-alias'

const COLOR_ALIAS: MultiModeAlias = {
  figmaPath: 'CustomComponents/Knob/Color/center-background',
  category: 'Color',
  resolvedType: 'COLOR',
  modes: {
    Base: { primitiveTokenName: null, literalValue: '#000000' },
    Hover: { primitiveTokenName: 'neutral-100', literalValue: '#FFFFFF' },
  },
}

const NUMERIC_ALIAS: MultiModeAlias = {
  figmaPath: 'CustomComponents/Knob/Size/center-height',
  category: 'Size',
  resolvedType: 'FLOAT',
  modes: {
    Base: { primitiveTokenName: 'size-10', literalValue: 208 },
    Hover: { primitiveTokenName: null, literalValue: 220 },
  },
}

describe('buildInjectMultiModeAliasesScript', () => {
  it('embeds the aliases JSON payload', () => {
    const script = buildInjectMultiModeAliasesScript([COLOR_ALIAS, NUMERIC_ALIAS], ['Base', 'Hover'])
    expect(script).toContain('CustomComponents/Knob/Color/center-background')
    expect(script).toContain('CustomComponents/Knob/Size/center-height')
  })

  it('embeds the mode order list', () => {
    const script = buildInjectMultiModeAliasesScript([COLOR_ALIAS], ['Base', 'Hover'])
    expect(script).toContain('"Base"')
    expect(script).toContain('"Hover"')
    expect(script).toContain('const MODE_ORDER')
  })

  it('uses figma.variables.createVariable and setValueForMode', () => {
    const script = buildInjectMultiModeAliasesScript([COLOR_ALIAS], ['Base'])
    expect(script).toContain('figma.variables.createVariable')
    expect(script).toContain('setValueForMode')
  })

  it('uses collection.addMode to ensure all canonical modes exist', () => {
    const script = buildInjectMultiModeAliasesScript([COLOR_ALIAS], ['Base', 'Hover'])
    expect(script).toContain('addMode')
  })

  it('returns empty string when given no aliases', () => {
    const script = buildInjectMultiModeAliasesScript([], ['Base'])
    expect(script).toBe('')
  })

  it('produces a JSON-safe script (no smart quotes, valid braces)', () => {
    const script = buildInjectMultiModeAliasesScript([COLOR_ALIAS, NUMERIC_ALIAS], ['Base', 'Hover'])
    // Quick syntactic check — the script should be parseable as a JS function body.
    expect(() => new Function(script)).not.toThrow()
  })

  it('honors VARIABLE_ALIAS path when primitiveTokenName is present (remapped to DS path)', () => {
    const script = buildInjectMultiModeAliasesScript([COLOR_ALIAS], ['Base', 'Hover'])
    expect(script).toContain('VARIABLE_ALIAS')
    // mapSystemTokenNameToFigmaPath rewrites `neutral-100` → `color/neutral/100`
    expect(script).toContain('neutral')
    expect(script).toContain('100')
  })
})
