/**
 * @file Card builder unit tests — content properties and action binding contract
 * @module engine/step4/tier4/card-builder.test
 * @category test
 * @depends engine/DesignSystem/Step4/tier4/card-builder
 */

import { describe, expect, it } from 'vitest'
import type { LibraryComponentAnatomy } from '../../../../core/tokens/component-anatomy-registry'
import { generateCardScript } from './card-builder'

const MOCK_ANATOMY: LibraryComponentAnatomy = {
  componentName: 'Card',
  componentKey: 'card',
  componentId: 'tier4-card',
  states: [],
  variants: {},
  slots: [],
  anatomy: { root: { element: 'article' } },
}

describe('generateCardScript', () => {
  it('creates the Card component with text and visibility properties', () => {
    const script = generateCardScript(MOCK_ANATOMY)

    expect(script).toContain("name: 'Card'")
    expect(script).toContain("addProperty(comp, 'Heading', 'TEXT', 'Card Title')")
    expect(script).toContain("addProperty(comp, 'Secondary Text', 'TEXT', 'Secondary text')")
    expect(script).toContain("'Description Text'")
    expect(script).toContain("addProperty(comp, 'Media', 'BOOLEAN', true)")
    expect(script).toContain("addProperty(comp, 'Description', 'BOOLEAN', true)")
    expect(script).toContain("addProperty(comp, 'Action', 'BOOLEAN', true)")
    expect(script).toContain("addProperty(comp, 'Primary Action', 'BOOLEAN', true)")
    expect(script).toContain("addProperty(comp, 'Secondary Action', 'BOOLEAN', true)")
  })

  it('binds Card text properties to visible text nodes', () => {
    const script = generateCardScript(MOCK_ANATOMY)

    expect(script).toContain("setReference(heading, 'characters', headingPropId)")
    expect(script).toContain("setReference(subtitle, 'characters', secondaryTextPropId)")
    expect(script).toContain("setReference(descText, 'characters', descriptionTextPropId)")
  })

  it('exposes Card action labels as top-level component properties', () => {
    const script = generateCardScript(MOCK_ANATOMY)

    expect(script).toContain("addProperty(comp, 'Primary Action Text', 'TEXT', 'Learn more')")
    expect(script).toContain("addProperty(comp, 'Secondary Action Text', 'TEXT', 'Details')")
    expect(script).toContain("btn1Label.name = 'Primary Action Label'")
    expect(script).toContain("btn2Label.name = 'Secondary Action Label'")
    expect(script).toContain("setReference(btn1Label, 'characters', primaryActionTextPropId)")
    expect(script).toContain("setReference(btn2Label, 'characters', secondaryActionTextPropId)")
    expect(script).not.toContain('bindButtonLabelReference')
  })
})
