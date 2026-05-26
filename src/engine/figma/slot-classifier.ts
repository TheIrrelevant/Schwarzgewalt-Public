/**
 * @file Pure slot classifier — Figma node snapshot → editable Slot list (v1: text + instance-text only)
 * @module engine/figma/slot-classifier
 * @category engine
 * @depends src/types/content.ts
 */

import type { Slot, SlotTree, TextSlot, InstanceTextSlot, InstanceIconSlot, ImageSlot, NodeVisibilitySlot, NodeIconSlot } from '../../types/content'

export type ComponentPropertyType = 'TEXT' | 'INSTANCE_SWAP' | 'BOOLEAN' | 'VARIANT'

export interface ComponentPropertySnapshot {
  readonly type: ComponentPropertyType
  readonly value: string | boolean
}

export type FillKind = 'solid' | 'image' | 'none' | 'other'

export interface NodeSnapshot {
  readonly id: string
  readonly type: string
  readonly name: string
  readonly characters?: string
  readonly componentProperties?: Readonly<Record<string, ComponentPropertySnapshot>>
  readonly fillKind?: FillKind
  readonly visible?: boolean
  readonly mainComponentId?: string
  readonly children?: readonly NodeSnapshot[]
}

const ICON_NAME_PREFIX = /^icon\//i

const IMAGE_NAME_PATTERN = /^(image|logo|media|photo|hero|mockup|cover|banner|thumb|thumbnail|avatar|picture|illustration|graphic)/i

const SKIP_PREFIX = '_'

function titleCase(name: string | undefined): string {
  if (typeof name !== 'string') return 'Untitled'
  const trimmed = name.trim()
  if (trimmed === '') return 'Untitled'
  const words = trimmed.replace(/[-_]+/g, ' ').split(/\s+/)
  return words.map((w) => (w.length === 0 ? '' : w[0].toUpperCase() + w.slice(1))).join(' ')
}

function shouldSkipNode(snapshot: NodeSnapshot): boolean {
  return typeof snapshot.name === 'string' && snapshot.name.startsWith(SKIP_PREFIX)
}

function classifyTextNode(snapshot: NodeSnapshot): TextSlot | null {
  if (snapshot.type !== 'TEXT') return null
  if (shouldSkipNode(snapshot)) return null
  return {
    kind: 'text',
    id: snapshot.id,
    nodeId: snapshot.id,
    label: titleCase(snapshot.name),
    current: snapshot.characters ?? '',
  }
}

const IMAGE_FILLABLE_TYPES = new Set<string>(['RECTANGLE', 'FRAME', 'ELLIPSE'])

function classifyIconNode(snapshot: NodeSnapshot): { swap: NodeIconSlot; visibility: NodeVisibilitySlot } | null {
  if (snapshot.type !== 'INSTANCE') return null
  if (shouldSkipNode(snapshot)) return null
  if (typeof snapshot.name !== 'string') return null
  if (!ICON_NAME_PREFIX.test(snapshot.name)) return null
  const iconName = snapshot.name.replace(ICON_NAME_PREFIX, '')
  const baseLabel = titleCase(iconName)
  return {
    swap: {
      kind: 'node-icon',
      id: `${snapshot.id}::icon`,
      nodeId: snapshot.id,
      label: baseLabel,
      current: snapshot.mainComponentId ?? '',
    },
    visibility: {
      kind: 'node-visibility',
      id: `${snapshot.id}::visible`,
      nodeId: snapshot.id,
      label: `${baseLabel} — Visible`,
      current: snapshot.visible ?? true,
    },
  }
}

function classifyImageNode(snapshot: NodeSnapshot): ImageSlot | null {
  if (!IMAGE_FILLABLE_TYPES.has(snapshot.type)) return null
  if (shouldSkipNode(snapshot)) return null
  const nameMatches = typeof snapshot.name === 'string' && IMAGE_NAME_PATTERN.test(snapshot.name.trim())
  const fillIsImage = snapshot.fillKind === 'image'
  // For FRAMEs, only emit image slot when the fill is genuinely an image — otherwise we'd surface
  // every frame named "image" or "logo" that's just a layout container.
  if (snapshot.type === 'FRAME' && !fillIsImage) return null
  if (!nameMatches && !fillIsImage) return null
  const fillKind = snapshot.fillKind ?? 'none'
  const currentFillType: 'solid' | 'image' | 'none' =
    fillKind === 'image' ? 'image' :
    fillKind === 'solid' ? 'solid' :
    'none'
  return {
    kind: 'image',
    id: snapshot.id,
    nodeId: snapshot.id,
    label: titleCase(snapshot.name),
    currentFillType,
  }
}

function classifyInstanceProperties(snapshot: NodeSnapshot): (InstanceTextSlot | InstanceIconSlot)[] {
  if (snapshot.type !== 'INSTANCE') return []
  if (shouldSkipNode(snapshot)) return []
  const props = snapshot.componentProperties
  if (!props) return []
  const slots: (InstanceTextSlot | InstanceIconSlot)[] = []
  for (const [propertyKey, prop] of Object.entries(props)) {
    if (prop.type === 'TEXT' && typeof prop.value === 'string') {
      slots.push({
        kind: 'instance-text',
        id: `${snapshot.id}::${propertyKey}`,
        nodeId: snapshot.id,
        propertyKey,
        label: `${titleCase(snapshot.name)} / ${stripVariantSuffix(propertyKey)}`,
        current: prop.value,
      })
    } else if (prop.type === 'INSTANCE_SWAP' && typeof prop.value === 'string') {
      slots.push({
        kind: 'instance-icon',
        id: `${snapshot.id}::${propertyKey}`,
        nodeId: snapshot.id,
        propertyKey,
        label: `${titleCase(snapshot.name)} / ${stripVariantSuffix(propertyKey)}`,
        current: prop.value,
      })
    }
  }
  return slots
}

function stripVariantSuffix(propertyKey: string): string {
  // Figma component property keys often look like "Label#1234:0" — strip the trailing #ID:idx
  const hashIdx = propertyKey.indexOf('#')
  return hashIdx === -1 ? propertyKey : propertyKey.slice(0, hashIdx)
}

function walk(snapshot: NodeSnapshot, sink: Slot[], insideInstance = false): void {
  if (shouldSkipNode(snapshot)) return

  // TEXT slots: skip when inside an INSTANCE — the TEXT child is property-bound, the
  // instance-text slot covers it. Avoids double-counting.
  if (!insideInstance) {
    const text = classifyTextNode(snapshot)
    if (text !== null) sink.push(text)
  }

  // IMAGE slots: emit regardless of nesting. RECTANGLE/FRAME with image fill is the actual
  // mutation target — no property covers it.
  const image = classifyImageNode(snapshot)
  if (image !== null) sink.push(image)

  if (snapshot.type === 'INSTANCE') {
    const iconSlots = classifyIconNode(snapshot)
    if (iconSlots !== null) {
      sink.push(iconSlots.swap)
      sink.push(iconSlots.visibility)
      // Icon instances are leaf-level edit surfaces — their children are vector primitives,
      // never user-editable. Stop here.
      return
    }
    for (const slot of classifyInstanceProperties(snapshot)) {
      sink.push(slot)
    }
    // Continue walking children to surface nested IMAGE-fill nodes (e.g., a Card instance with
    // an internal media frame). insideInstance flag suppresses TEXT slot emission below to
    // prevent duplication with the instance-text props.
    if (snapshot.children) {
      for (const child of snapshot.children) walk(child, sink, true)
    }
    return
  }

  if (snapshot.children) {
    for (const child of snapshot.children) walk(child, sink, insideInstance)
  }
}

export function classifySection(section: NodeSnapshot): SlotTree {
  const slots: Slot[] = []
  // The section root may itself be an INSTANCE (e.g., header-05 = Navbar). Emit any property
  // slots it carries, then descend into children with insideInstance=true (children of this
  // root INSTANCE are part of the instance tree).
  const sectionIsInstance = section.type === 'INSTANCE'
  if (sectionIsInstance) {
    for (const slot of classifyInstanceProperties(section)) {
      slots.push(slot)
    }
  }
  if (section.children) {
    for (const child of section.children) walk(child, slots, sectionIsInstance)
  }
  return {
    sectionNodeId: section.id,
    sectionName: section.name,
    slots,
  }
}
