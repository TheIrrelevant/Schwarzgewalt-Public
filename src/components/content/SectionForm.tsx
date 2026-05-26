/**
 * @file Section form — renders a SlotTree as a list of inputs (v1: text + instance-text only)
 * @module components/content/section-form
 * @category component
 * @depends src/types/content.ts
 */

import type { Slot, SlotTree, SlotValue } from '../../types/content'
import type { IconLibraryEntry } from '../../engine/figma/content-bridge'
import { TextInput } from './inputs/TextInput'
import { ImageUpload } from './inputs/ImageUpload'
import { IconDropdown } from './inputs/IconDropdown'
import { ToggleSwitch } from './inputs/ToggleSwitch'

interface SectionFormProps {
  readonly slotTree: SlotTree
  readonly values: Readonly<Record<string, SlotValue>>
  readonly onChange: (slotId: string, value: SlotValue) => void
  readonly iconLibrary: readonly IconLibraryEntry[]
  readonly iconLibraryLoading: boolean
  readonly iconLibraryError: string | null
}

export function SectionForm({ slotTree, values, onChange, iconLibrary, iconLibraryLoading, iconLibraryError }: SectionFormProps) {
  if (slotTree.slots.length === 0) {
    return (
      <div className="rounded-default border border-ash/15 px-4 py-6 text-center">
        <p className="text-sm text-ash/60">No editable content detected in this section.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {slotTree.slots.map((slot) => renderSlot(slot, values, onChange, iconLibrary, iconLibraryLoading, iconLibraryError))}
    </div>
  )
}

function renderSlot(
  slot: Slot,
  values: Readonly<Record<string, SlotValue>>,
  onChange: (slotId: string, value: SlotValue) => void,
  iconLibrary: readonly IconLibraryEntry[],
  iconLibraryLoading: boolean,
  iconLibraryError: string | null,
) {
  if (slot.kind === 'text' || slot.kind === 'instance-text') {
    const stored = values[slot.id]
    const value = typeof stored === 'string' ? stored : slot.current
    return (
      <TextInput
        key={slot.id}
        label={slot.label}
        value={value}
        placeholder={slot.current}
        onChange={(v) => onChange(slot.id, v)}
      />
    )
  }
  if (slot.kind === 'image') {
    const stored = values[slot.id]
    const value = typeof stored === 'string' ? stored : ''
    return (
      <ImageUpload
        key={slot.id}
        label={slot.label}
        value={value}
        onChange={(v) => onChange(slot.id, v)}
      />
    )
  }
  if (slot.kind === 'instance-icon' || slot.kind === 'node-icon') {
    const stored = values[slot.id]
    const value = typeof stored === 'string' ? stored : slot.current
    return (
      <IconDropdown
        key={slot.id}
        label={slot.label}
        value={value}
        options={iconLibrary}
        loading={iconLibraryLoading}
        error={iconLibraryError}
        onChange={(v) => onChange(slot.id, v)}
      />
    )
  }
  if (slot.kind === 'node-visibility') {
    const stored = values[slot.id]
    const value = typeof stored === 'boolean' ? stored : slot.current
    return (
      <ToggleSwitch
        key={slot.id}
        label={slot.label}
        value={value}
        onChange={(v) => onChange(slot.id, v)}
      />
    )
  }
  return (
    <div key={slot.id} className="rounded-default border border-ash/10 px-3 py-2 text-xs text-ash/40">
      {slot.label} — unsupported in v1 ({slot.kind})
    </div>
  )
}
