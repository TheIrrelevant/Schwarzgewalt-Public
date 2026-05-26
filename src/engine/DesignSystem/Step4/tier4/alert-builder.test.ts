/**
 * @file Alert builder unit tests — token map, variant matrix, script generator
 * @module engine/step4/tier4/alert-builder.test
 * @category test
 * @last-updated 2026-04-16T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Initial test file for use_figma script generator pattern (Phase 3 migration)
 */

import { describe, it, expect } from 'vitest'
import alertTokensJson from '../../../../../Library/Component Tokens/Tier-4/alert-tokens.json'
import alertAnatomyJson from '../../../../../Library/Component Anatomy/Tier-4/alert-anatomy.json'
import { generateAlertScript } from './alert-builder'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Alert',
  componentKey: 'alert',
  componentId: 'tier4-alert',
  states: [],
  variants: {},
  slots: [],
  anatomy: { root: { element: 'div', role: 'alert' } },
}

describe('Alert Token Map', () => {
  it('has correct componentKey', () => {
    expect(alertTokensJson.componentKey).toBe('alert')
  })

  it('has _metadata with tier-4', () => {
    expect(alertTokensJson._metadata.tier).toBe('tier-4')
  })

  it('has class composite', () => {
    expect(alertTokensJson.class).toBe('composite')
  })

  it('has 3 appearances', () => {
    expect(alertTokensJson.appearances).toEqual(['announcement', 'warning', 'error'])
  })

  it('has fill aliases for all 3 appearances', () => {
    const aliases = alertTokensJson.aliases as Record<string, string>
    expect(aliases['alert/announcement/fill']).toBe('primary-500')
    expect(aliases['alert/warning/fill']).toBe('warning-500')
    expect(aliases['alert/error/fill']).toBe('error-500')
  })

  it('has text aliases for all 3 appearances', () => {
    const aliases = alertTokensJson.aliases as Record<string, string>
    expect(aliases['alert/announcement/text']).toBe('color-light')
    expect(aliases['alert/warning/text']).toBe('neutral-900')
    expect(aliases['alert/error/text']).toBe('color-light')
  })

  it('has icon aliases for all 3 appearances', () => {
    const aliases = alertTokensJson.aliases as Record<string, string>
    expect(aliases['alert/announcement/icon']).toBe('color-light')
    expect(aliases['alert/warning/icon']).toBe('neutral-900')
    expect(aliases['alert/error/icon']).toBe('color-light')
  })

  it('has exactly 9 aliases (3 appearances x 3 properties)', () => {
    expect(Object.keys(alertTokensJson.aliases).length).toBe(9)
  })

  it('has Lucide icon mapping for each appearance', () => {
    const icons = alertTokensJson.leadingIcon.icons as Record<string, string>
    expect(icons.announcement).toBe('info')
    expect(icons.warning).toBe('triangle-alert')
    expect(icons.error).toBe('circle-x')
  })

  it('has ActionSlot referencing link component', () => {
    expect(alertTokensJson.slots.ActionSlot.component).toBe('link')
  })
})

describe('Alert Anatomy', () => {
  it('has correct componentKey', () => {
    expect(alertAnatomyJson.componentKey).toBe('alert')
  })

  it('has correct componentName', () => {
    expect(alertAnatomyJson.componentName).toBe('Alert')
  })
})

describe('Alert Variant Matrix', () => {
  it('produces 3 Appearance variants', () => {
    expect(alertTokensJson.appearances).toHaveLength(3)
  })

  it('has Appearance as variant axis', () => {
    expect(alertTokensJson.variantAxes).toContain('Appearance')
  })

  it('every appearance has fill, text, and icon aliases', () => {
    const aliases = alertTokensJson.aliases as Record<string, string>
    for (const appearance of alertTokensJson.appearances) {
      expect(aliases[`alert/${appearance}/fill`]).toBeDefined()
      expect(aliases[`alert/${appearance}/text`]).toBeDefined()
      expect(aliases[`alert/${appearance}/icon`]).toBeDefined()
    }
  })
})

describe('generateAlertScript', () => {
  it('returns a non-empty string', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(typeof script).toBe('string')
    expect(script.length).toBeGreaterThan(0)
  })

  it('embeds all 3 appearances', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('"announcement"')
    expect(script).toContain('"warning"')
    expect(script).toContain('"error"')
  })

  it('calls combineVariants to create component set', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('combineVariants')
    expect(script).toContain("'Alert'")
  })

  it('resolves Link dependency via findComponentSet', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain("findComponentSet('Link')")
  })

  it('resolves Lucide icons via findComponent', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('findComponent(iconName)')
  })

  it('uses makeInstance for icon and link instances', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('makeInstance(iconComp')
    expect(script).toContain('makeInstance(linkDefaultVariant')
  })

  it('binds fill tokens per appearance', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('bindFill(comp')
    expect(script).toContain("'alert/' + appearance + '/fill'")
  })

  it('binds text color tokens per appearance', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('bindFill(contentText')
    expect(script).toContain("'alert/' + appearance + '/text'")
  })

  it('binds icon stroke via findVectorChild + setStroke', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('findVectorChild')
    expect(script).toContain('setStroke')
    expect(script).toContain("'alert/' + appearance + '/icon'")
  })

  it('adds TEXT, BOOLEAN properties for Content, Show Leading, Show Action', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain("'Content'")
    expect(script).toContain("'TEXT'")
    expect(script).toContain("'Show Leading'")
    expect(script).toContain("'Show Action'")
    expect(script).toContain("'BOOLEAN'")
  })

  it('sets property references for characters and visible', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain("setReference(child, 'characters'")
    expect(script).toContain("setReference(child, 'visible'")
  })

  it('binds spacing tokens for padding and gap', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain("'space-2'")
    expect(script).toContain("'space-3'")
    expect(script).toContain("'space-4'")
  })

  it('disables clipsContent on root components', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('clipsContent = false')
  })

  it('clears icon instance fill via clearFill', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('clearFill(iconInst)')
  })

  it('sets content text to FILL horizontal sizing', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain("layoutSizingHorizontal = 'FILL'")
  })

  it('returns json.safe result with componentSetId', () => {
    const script = generateAlertScript(MOCK_ANATOMY)
    expect(script).toContain('json.safe')
    expect(script).toContain('componentSetId')
  })
})
