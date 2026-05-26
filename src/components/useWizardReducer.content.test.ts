/**
 * @file Reducer tests for CONTENT_* actions (Content phase v1)
 * @module components/use-wizard-reducer.content.test
 * @category test
 */

import { describe, it, expect } from 'vitest'
import { wizardReducer } from './useWizardReducer'
import { INITIAL_WIZARD_STATE } from '../types/wizard'
import type { SectionRef, SlotTree } from '../types/content'

const refA: SectionRef = {
  pageId: 'p1',
  pageName: 'Home',
  sectionInstanceId: 'sec-1',
  figmaNodeId: 'fig:1',
  templateKey: 'header-01',
}
const refB: SectionRef = {
  pageId: 'p1',
  pageName: 'Home',
  sectionInstanceId: 'sec-2',
  figmaNodeId: 'fig:2',
  templateKey: 'contents-01',
}

const tree: SlotTree = {
  sectionNodeId: 'fig:1',
  sectionName: 'header-01',
  slots: [
    { kind: 'text', id: 's1', nodeId: 'n1', label: 'Heading', current: 'old' },
  ],
}

describe('reducer: CONTENT_INIT_ORDER', () => {
  it('seeds order and resets index to 0', () => {
    const s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'CONTENT_INIT_ORDER', order: [refA, refB] })
    expect(s.content.sectionOrder).toEqual([refA, refB])
    expect(s.content.currentSectionIndex).toBe(0)
    expect(s.content.bySection).toEqual({})
  })

  it('prunes bySection entries whose figmaNodeId is no longer in order', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'CONTENT_INIT_ORDER', order: [refA, refB] })
    s = wizardReducer(s, { type: 'CONTENT_SLOT_TREE_LOADED', figmaNodeId: 'fig:1', slotTree: tree })
    s = wizardReducer(s, { type: 'CONTENT_SLOT_TREE_LOADED', figmaNodeId: 'fig:2', slotTree: { ...tree, sectionNodeId: 'fig:2' } })
    s = wizardReducer(s, { type: 'CONTENT_INIT_ORDER', order: [refA] })
    expect(Object.keys(s.content.bySection)).toEqual(['fig:1'])
  })
})

describe('reducer: CONTENT_SET_SECTION', () => {
  it('clamps to valid range', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'CONTENT_INIT_ORDER', order: [refA, refB] })
    s = wizardReducer(s, { type: 'CONTENT_SET_SECTION', index: 5 })
    expect(s.content.currentSectionIndex).toBe(1)
    s = wizardReducer(s, { type: 'CONTENT_SET_SECTION', index: -3 })
    expect(s.content.currentSectionIndex).toBe(0)
  })

  it('is a no-op when sectionOrder is empty', () => {
    const s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'CONTENT_SET_SECTION', index: 1 })
    expect(s).toBe(INITIAL_WIZARD_STATE)
  })
})

describe('reducer: CONTENT_SLOT_TREE_LOADED', () => {
  it('stores the slot tree and flips status to editing', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'CONTENT_INIT_ORDER', order: [refA] })
    s = wizardReducer(s, { type: 'CONTENT_SLOT_TREE_LOADED', figmaNodeId: 'fig:1', slotTree: tree })
    expect(s.content.bySection['fig:1'].slotTree).toEqual(tree)
    expect(s.content.bySection['fig:1'].status).toBe('editing')
  })
})

describe('reducer: CONTENT_SET_VALUE', () => {
  it('writes a slot value into the section entry', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'CONTENT_INIT_ORDER', order: [refA] })
    s = wizardReducer(s, { type: 'CONTENT_SLOT_TREE_LOADED', figmaNodeId: 'fig:1', slotTree: tree })
    s = wizardReducer(s, { type: 'CONTENT_SET_VALUE', figmaNodeId: 'fig:1', slotId: 's1', value: 'new heading' })
    expect(s.content.bySection['fig:1'].values).toEqual({ s1: 'new heading' })
  })

  it('initializes section entry on first write even without prior tree load', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'CONTENT_INIT_ORDER', order: [refA] })
    s = wizardReducer(s, { type: 'CONTENT_SET_VALUE', figmaNodeId: 'fig:1', slotId: 's1', value: 'x' })
    expect(s.content.bySection['fig:1'].values).toEqual({ s1: 'x' })
    expect(s.content.bySection['fig:1'].status).toBe('pending')
  })
})

describe('reducer: CONTENT_APPLY_* lifecycle', () => {
  it('REQUEST → applying, SUCCESS → applied, ERROR → error', () => {
    let s = wizardReducer(INITIAL_WIZARD_STATE, { type: 'CONTENT_INIT_ORDER', order: [refA] })
    s = wizardReducer(s, { type: 'CONTENT_SLOT_TREE_LOADED', figmaNodeId: 'fig:1', slotTree: tree })

    s = wizardReducer(s, { type: 'CONTENT_APPLY_REQUEST', figmaNodeId: 'fig:1' })
    expect(s.content.bySection['fig:1'].status).toBe('applying')

    s = wizardReducer(s, { type: 'CONTENT_APPLY_SUCCESS', figmaNodeId: 'fig:1' })
    expect(s.content.bySection['fig:1'].status).toBe('applied')

    s = wizardReducer(s, { type: 'CONTENT_APPLY_ERROR', figmaNodeId: 'fig:1', error: 'boom' })
    expect(s.content.bySection['fig:1'].status).toBe('error')
    expect(s.content.bySection['fig:1'].error).toBe('boom')
  })
})

describe('reducer: immutability', () => {
  it('does not mutate the original state', () => {
    const before = INITIAL_WIZARD_STATE
    const after = wizardReducer(before, { type: 'CONTENT_INIT_ORDER', order: [refA] })
    expect(before.content.sectionOrder).toEqual([])
    expect(after).not.toBe(before)
    expect(after.content).not.toBe(before.content)
  })
})
