/**
 * @file Wizard reducer — multi-page state invariants
 * @module components/use-wizard-reducer.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import { wizardReducer } from './useWizardReducer'
import { INITIAL_WIZARD_STATE } from '../types/wizard'
import { MAX_PAGES } from '../types/product-design'

describe('wizardReducer multi-page', () => {
  it('initial state is one-page with a single empty Page 1', () => {
    expect(INITIAL_WIZARD_STATE.isOnePage).toBe(true)
    expect(INITIAL_WIZARD_STATE.pages.length).toBe(1)
    expect(INITIAL_WIZARD_STATE.pages[0].name).toBe('Page 1')
    expect(INITIAL_WIZARD_STATE.pages[0].sections).toEqual([])
    expect(INITIAL_WIZARD_STATE.activePageId).toBe(INITIAL_WIZARD_STATE.pages[0].id)
  })

  it('TOGGLE_ONE_PAGE off expands single page to 3 default pages', () => {
    const next = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_ONE_PAGE', isOnePage: false })
    expect(next.isOnePage).toBe(false)
    expect(next.pages.length).toBe(3)
    expect(next.pages.map((p) => p.name)).toEqual(['Page 1', 'Page 2', 'Page 3'])
    expect(next.activePageId).toBe(INITIAL_WIZARD_STATE.activePageId)
  })

  it('TOGGLE_ONE_PAGE on collapses to active page only', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_ONE_PAGE', isOnePage: false })
    s = wizardReducer(s, { type: 'SET_ACTIVE_PAGE', id: s.pages[1].id })
    s = wizardReducer(s, { type: 'TOGGLE_ONE_PAGE', isOnePage: true })
    expect(s.isOnePage).toBe(true)
    expect(s.pages.length).toBe(1)
    expect(s.pages[0].name).toBe('Page 2')
    expect(s.activePageId).toBe(s.pages[0].id)
  })

  it('ADD_PAGE appends and makes the new page active', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_ONE_PAGE', isOnePage: false })
    s = wizardReducer(s, { type: 'ADD_PAGE' })
    expect(s.pages.length).toBe(4)
    expect(s.pages[3].name).toBe('Page 4')
    expect(s.activePageId).toBe(s.pages[3].id)
  })

  it('ADD_PAGE caps at MAX_PAGES', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_ONE_PAGE', isOnePage: false })
    while (s.pages.length < MAX_PAGES) s = wizardReducer(s, { type: 'ADD_PAGE' })
    expect(s.pages.length).toBe(MAX_PAGES)
    const blocked = wizardReducer(s, { type: 'ADD_PAGE' })
    expect(blocked).toBe(s)
  })

  it('REMOVE_PAGE drops the target and reassigns active when needed', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_ONE_PAGE', isOnePage: false })
    const removedId = s.pages[1].id
    s = wizardReducer(s, { type: 'SET_ACTIVE_PAGE', id: removedId })
    s = wizardReducer(s, { type: 'REMOVE_PAGE', id: removedId })
    expect(s.pages.length).toBe(2)
    expect(s.pages.some((p) => p.id === removedId)).toBe(false)
    expect(s.activePageId).toBe(s.pages[0].id)
  })

  it('REMOVE_PAGE refuses when only one page remains', () => {
    const s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'REMOVE_PAGE', id: INITIAL_WIZARD_STATE.activePageId })
    expect(s).toBe(INITIAL_WIZARD_STATE)
  })

  it('RENAME_PAGE updates name and trims whitespace', () => {
    const id = INITIAL_WIZARD_STATE.activePageId
    const s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'RENAME_PAGE', id, name: '  About Me  ' })
    expect(s.pages[0].name).toBe('About Me')
  })

  it('RENAME_PAGE rejects empty name', () => {
    const id = INITIAL_WIZARD_STATE.activePageId
    const s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'RENAME_PAGE', id, name: '   ' })
    expect(s).toBe(INITIAL_WIZARD_STATE)
  })

  it('SET_PAGE_SECTIONS only mutates the target page', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_ONE_PAGE', isOnePage: false })
    const target = s.pages[1].id
    const sections = [{ sectionKey: 'header', variantKey: 'header-01' }]
    s = wizardReducer(s, { type: 'SET_PAGE_SECTIONS', id: target, sections })
    expect(s.pages[1].sections).toEqual(sections)
    expect(s.pages[0].sections).toEqual([])
    expect(s.pages[2].sections).toEqual([])
  })

  it('SET_ACTIVE_PAGE ignores unknown ids', () => {
    const s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'SET_ACTIVE_PAGE', id: 'nonexistent-id' })
    expect(s).toBe(INITIAL_WIZARD_STATE)
  })

  it('SET_PRODUCT_TYPE clears sections on every page but keeps page structure', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_ONE_PAGE', isOnePage: false })
    s = wizardReducer(s, { type: 'SET_PAGE_SECTIONS', id: s.pages[0].id, sections: [{ sectionKey: 'header', variantKey: 'header-01' }] })
    s = wizardReducer(s, { type: 'SET_PAGE_SECTIONS', id: s.pages[1].id, sections: [{ sectionKey: 'footer', variantKey: 'footer-01' }] })
    s = wizardReducer(s, { type: 'SET_PRODUCT_TYPE', productType: 'web' })
    expect(s.pages.length).toBe(3)
    expect(s.pages.every((p) => p.sections.length === 0)).toBe(true)
  })
})

describe('wizardReducer treatmentScopes', () => {
  it('initial treatmentScopes is empty', () => {
    expect(INITIAL_WIZARD_STATE.treatmentScopes).toEqual({})
  })

  it('TOGGLE_TREATMENT activates a treatment with empty scope', () => {
    const s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_TREATMENT', treatment: 'glassmorphism' })
    expect(s.treatmentScopes).toEqual({ glassmorphism: [] })
  })

  it('TOGGLE_TREATMENT twice removes the treatment', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_TREATMENT', treatment: 'soft' })
    s = wizardReducer(s, { type: 'TOGGLE_TREATMENT', treatment: 'soft' })
    expect(s.treatmentScopes).toEqual({})
  })

  it('TOGGLE_COMPONENT_IN_TREATMENT activates treatment and adds component', () => {
    const s = wizardReducer(INITIAL_WIZARD_STATE, {
      type: 'TOGGLE_COMPONENT_IN_TREATMENT',
      treatment: 'glassmorphism',
      componentKey: 'Card',
    })
    expect(s.treatmentScopes.glassmorphism).toEqual(['Card'])
  })

  it('TOGGLE_COMPONENT_IN_TREATMENT removes component when already present', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, {
      type: 'TOGGLE_COMPONENT_IN_TREATMENT', treatment: 'soft', componentKey: 'Button',
    })
    s = wizardReducer(s, {
      type: 'TOGGLE_COMPONENT_IN_TREATMENT', treatment: 'soft', componentKey: 'Button',
    })
    expect(s.treatmentScopes.soft).toEqual([])
  })

  it('exclusivity: assigning component to second treatment removes it from the first', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, {
      type: 'TOGGLE_COMPONENT_IN_TREATMENT', treatment: 'soft', componentKey: 'Card',
    })
    s = wizardReducer(s, {
      type: 'TOGGLE_COMPONENT_IN_TREATMENT', treatment: 'glassmorphism', componentKey: 'Card',
    })
    expect(s.treatmentScopes.soft).toEqual([])
    expect(s.treatmentScopes.glassmorphism).toEqual(['Card'])
  })

  it('CLEAR_TREATMENT_SCOPES resets all', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'TOGGLE_TREATMENT', treatment: 'soft' })
    s = wizardReducer(s, { type: 'TOGGLE_TREATMENT', treatment: 'glassmorphism' })
    s = wizardReducer(s, { type: 'CLEAR_TREATMENT_SCOPES' })
    expect(s.treatmentScopes).toEqual({})
  })
})
