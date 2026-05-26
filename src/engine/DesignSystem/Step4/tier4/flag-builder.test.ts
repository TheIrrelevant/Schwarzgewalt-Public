/**
 * @file Flag builder unit tests — token map, variant matrix, script generator
 * @module engine/step4/tier4/flag-builder.test
 * @category test
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Initial test file for use_figma script generator pattern (Phase 3 migration)
 */

import { describe, it, expect } from 'vitest'
import flagTokensJson from '../../../../../Library/Component Tokens/Tier-4/flag-tokens.json'
import flagAnatomyJson from '../../../../../Library/Component Anatomy/Tier-4/flag-anatomy.json'
import { generateFlagScript } from './flag-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Flag',
  componentKey: 'flag',
  componentId: 'tier4-flag',
  states: [],
  variants: {},
  slots: [],
  anatomy: { root: { element: 'div', role: 'status' } },
}

describe('Flag Token Map', () => {
  it('has correct componentKey', () => {
    expect(flagTokensJson.componentKey).toBe('flag')
  })

  it('has _metadata with tier-4', () => {
    expect(flagTokensJson._metadata.tier).toBe('tier-4')
  })

  it('has class composite', () => {
    expect(flagTokensJson.class).toBe('composite')
  })

  it('has 5 appearances', () => {
    expect(flagTokensJson.appearances).toEqual(['info', 'success', 'warning', 'error', 'discovery'])
  })

  it('has 3 types', () => {
    expect(flagTokensJson.types).toEqual(['default', 'collapsed', 'expanded'])
  })

  it('has fill aliases for all 5 appearances', () => {
    const aliases = flagTokensJson.aliases as Record<string, string>
    expect(aliases['flag/info/fill']).toBe('info-500')
    expect(aliases['flag/success/fill']).toBe('success-500')
    expect(aliases['flag/warning/fill']).toBe('warning-500')
    expect(aliases['flag/error/fill']).toBe('error-500')
    expect(aliases['flag/discovery/fill']).toBe('primary-500')
  })

  it('has text aliases for all 5 appearances', () => {
    const aliases = flagTokensJson.aliases as Record<string, string>
    for (const app of flagTokensJson.appearances) {
      expect(aliases[`flag/${app}/text`]).toBeDefined()
    }
  })

  it('warning text is neutral-900, others are color-light', () => {
    const aliases = flagTokensJson.aliases as Record<string, string>
    expect(aliases['flag/warning/text']).toBe('neutral-900')
    expect(aliases['flag/info/text']).toBe('color-light')
    expect(aliases['flag/success/text']).toBe('color-light')
    expect(aliases['flag/error/text']).toBe('color-light')
    expect(aliases['flag/discovery/text']).toBe('color-light')
  })

  it('has exactly 20 aliases (5 appearances x 4 properties)', () => {
    expect(Object.keys(flagTokensJson.aliases).length).toBe(20)
  })

  it('has Lucide leading icon per appearance', () => {
    const icons = flagTokensJson.leadingIcon.icons as Record<string, string>
    expect(icons.info).toBe('info')
    expect(icons.success).toBe('circle-check')
    expect(icons.warning).toBe('triangle-alert')
    expect(icons.error).toBe('circle-x')
    expect(icons.discovery).toBe('sparkles')
  })

  it('has Lucide suffix icon per type', () => {
    const icons = flagTokensJson.suffixIcon.icons as Record<string, string>
    expect(icons.default).toBe('x')
    expect(icons.collapsed).toBe('chevron-down')
    expect(icons.expanded).toBe('chevron-up')
  })

  it('has DismissSlot and ExpandContentSlot', () => {
    expect(flagTokensJson.slots.DismissSlot.component).toBe('icon-button')
    expect(flagTokensJson.slots.ExpandContentSlot.component).toBe('button')
  })
})

describe('Flag Anatomy', () => {
  it('has correct componentKey', () => {
    expect(flagAnatomyJson.componentKey).toBe('flag')
  })

  it('has correct componentName', () => {
    expect(flagAnatomyJson.componentName).toBe('Flag')
  })
})

describe('Flag Variant Matrix', () => {
  it('produces 15 variants (5 appearances x 3 types)', () => {
    const total = flagTokensJson.appearances.length * flagTokensJson.types.length
    expect(total).toBe(15)
  })

  it('has Type and Appearance as variant axes', () => {
    expect(flagTokensJson.variantAxes).toContain('Type')
    expect(flagTokensJson.variantAxes).toContain('Appearance')
  })

  it('every appearance has fill, text, icon, and title aliases', () => {
    const aliases = flagTokensJson.aliases as Record<string, string>
    for (const app of flagTokensJson.appearances) {
      expect(aliases[`flag/${app}/fill`]).toBeDefined()
      expect(aliases[`flag/${app}/text`]).toBeDefined()
      expect(aliases[`flag/${app}/icon`]).toBeDefined()
      expect(aliases[`flag/${app}/title`]).toBeDefined()
    }
  })
})

describe('generateFlagScript', () => {
  it('returns a non-empty string', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(0)
  })

  it('embeds all 5 appearances', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('"info"')
    expect(script).toContain('"success"')
    expect(script).toContain('"warning"')
    expect(script).toContain('"error"')
    expect(script).toContain('"discovery"')
  })

  it('embeds all 3 types', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('"default"')
    expect(script).toContain('"collapsed"')
    expect(script).toContain('"expanded"')
  })

  it('calls combineVariants to create component set', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('combineVariants')
    expect(script).toContain("'Flag'")
  })

  it('resolves Button, IconButton, Link dependencies', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain("findComponentSet('Button')")
    expect(script).toContain("findComponentSet('IconButton')")
    expect(script).toContain("findComponentSet('Link')")
  })

  it('resolves Lucide icons via findComponent', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('findComponent(iconName)')
    expect(script).toContain('findComponent(suffixIconName)')
  })

  it('binds fill tokens per appearance', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain("'flag/' + appearance + '/fill'")
  })

  it('binds title and text color tokens per appearance', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain("'flag/' + appearance + '/title'")
    expect(script).toContain("'flag/' + appearance + '/text'")
  })

  it('binds icon stroke via findVectorChild + setStroke', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('findVectorChild')
    expect(script).toContain('setStroke')
    expect(script).toContain("'flag/' + appearance + '/icon'")
  })

  it('adds TEXT properties for Title and Description', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain("'Title'")
    expect(script).toContain("'Description'")
    expect(script).toContain("'TEXT'")
  })

  it('adds BOOLEAN properties for Show Description and Show Action', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain("'Show Description'")
    expect(script).toContain("'Show Action'")
    expect(script).toContain("'BOOLEAN'")
  })

  it('hides description in collapsed type', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('isCollapsed')
    expect(script).toContain('descFrame.visible = false')
  })

  it('hides action in collapsed and default types', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('actionRow.visible = false')
  })

  it('swaps suffix icon on IconButton per type', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('swapComponent')
  })

  it('binds spacing tokens', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain("'space-2'")
    expect(script).toContain("'space-4'")
  })

  it('disables clipsContent on root components', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('clipsContent = false')
  })

  it('returns json.safe result with componentSetId', () => {
    const script = generateFlagScript(MOCK_ANATOMY)
    expect(script).toContain('json.safe')
    expect(script).toContain('componentSetId')
  })
})
