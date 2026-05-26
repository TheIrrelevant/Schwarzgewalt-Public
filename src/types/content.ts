/**
 * @file Content phase types — slot tree, section content, content state
 * @module types/content
 * @category type
 */

export type SlotKind =
  | 'text'
  | 'image'
  | 'icon'
  | 'node-icon'
  | 'instance-text'
  | 'instance-icon'
  | 'instance-bool'
  | 'node-visibility'

interface SlotBase {
  readonly id: string
  readonly nodeId: string
  readonly label: string
}

export interface TextSlot extends SlotBase {
  readonly kind: 'text'
  readonly current: string
}

export interface ImageSlot extends SlotBase {
  readonly kind: 'image'
  readonly currentFillType: 'solid' | 'image' | 'none'
}

export interface IconSlot extends SlotBase {
  readonly kind: 'icon'
  readonly current: string
}

export interface NodeIconSlot extends SlotBase {
  readonly kind: 'node-icon'
  readonly current: string
}

export interface InstanceTextSlot extends SlotBase {
  readonly kind: 'instance-text'
  readonly propertyKey: string
  readonly current: string
}

export interface InstanceIconSlot extends SlotBase {
  readonly kind: 'instance-icon'
  readonly propertyKey: string
  readonly current: string
}

export interface InstanceBoolSlot extends SlotBase {
  readonly kind: 'instance-bool'
  readonly propertyKey: string
  readonly current: boolean
}

export interface NodeVisibilitySlot extends SlotBase {
  readonly kind: 'node-visibility'
  readonly current: boolean
}

export type Slot =
  | TextSlot
  | ImageSlot
  | IconSlot
  | NodeIconSlot
  | InstanceTextSlot
  | InstanceIconSlot
  | InstanceBoolSlot
  | NodeVisibilitySlot

export interface SlotTree {
  readonly sectionNodeId: string
  readonly sectionName: string
  readonly slots: readonly Slot[]
}

export interface SectionRef {
  readonly pageId: string
  readonly pageName: string
  readonly sectionInstanceId: string
  readonly figmaNodeId: string
  readonly templateKey: string
}

export type SectionContentStatus =
  | 'pending'
  | 'discovering'
  | 'editing'
  | 'applying'
  | 'applied'
  | 'error'

export type SlotValue = string | boolean

export interface SectionContentEntry {
  readonly slotTree: SlotTree | null
  readonly values: Readonly<Record<string, SlotValue>>
  readonly status: SectionContentStatus
  readonly error?: string
}

export interface ContentState {
  readonly currentSectionIndex: number
  readonly sectionOrder: readonly SectionRef[]
  readonly bySection: Readonly<Record<string, SectionContentEntry>>
}

export const INITIAL_CONTENT_STATE: ContentState = {
  currentSectionIndex: 0,
  sectionOrder: [],
  bySection: {},
}

export const INITIAL_SECTION_CONTENT_ENTRY: SectionContentEntry = {
  slotTree: null,
  values: {},
  status: 'pending',
}
