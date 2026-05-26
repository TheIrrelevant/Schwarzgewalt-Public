/**
 * @file Component specification data for design system components
 * @module data/component-specs
 * @category data
 */

/**
 * Component Specs — Auto-generated from Component Anatomy JSON
 *
 * This module dynamically imports Component Anatomy.json and converts
 * each component into a ComponentSpec for the wizard UI. No hardcoded
 * component list — when the JSON is updated, specs update automatically.
 */

import { ComponentCategory, ComponentClass } from '../types/components'
import type { ComponentSpec, ComponentVariant, ComponentSize } from '../types/components'
import componentAnatomyIndex from '../../Library/Component Anatomy/index.json'

// ── Category Classification ───────────────────────────────────────

/** Map PascalCase anatomy keys to categories */
const CATEGORY_MAP: Record<string, ComponentCategory> = {
  // Buttons
  Button: ComponentCategory.buttons,
  Switch: ComponentCategory.buttons,
  ToggleButton: ComponentCategory.buttons,
  // Inputs
  TextInput: ComponentCategory.inputs,
  TextArea: ComponentCategory.inputs,
  Checkbox: ComponentCategory.inputs,
  RadioGroup: ComponentCategory.inputs,
  Select: ComponentCategory.inputs,
  Range: ComponentCategory.inputs,
  // Navigation
  Tabs: ComponentCategory.navigation,
  Breadcrumb: ComponentCategory.navigation,
  Accordion: ComponentCategory.navigation,
  Pagination: ComponentCategory.navigation,
  Stepper: ComponentCategory.navigation,
  Menu: ComponentCategory.navigation,
  // Data Display
  Avatar: ComponentCategory.data_display,
  AvatarGroup: ComponentCategory.data_display,
  Badge: ComponentCategory.data_display,
  Card: ComponentCategory.data_display,
  Tag: ComponentCategory.data_display,
  Table: ComponentCategory.data_display,
  // Feedback
  Alert: ComponentCategory.feedback,
  Flag: ComponentCategory.feedback,
  InlineMessage: ComponentCategory.feedback,
  ProgressBar: ComponentCategory.feedback,
  Skeleton: ComponentCategory.feedback,
  Spinner: ComponentCategory.feedback,
  // Layout
  Divider: ComponentCategory.layout,
  // Overlay
  Dialog: ComponentCategory.overlay,
  Popover: ComponentCategory.overlay,
  Tooltip: ComponentCategory.overlay,
}

const CLASS_MAP: Record<string, ComponentClass> = {
  Accordion: ComponentClass.composite,
  Alert: ComponentClass.composite,
  Appbar: ComponentClass.shell,
  Avatar: ComponentClass.primitive,
  AvatarGroup: ComponentClass.composite,
  Badge: ComponentClass.primitive,
  Breadcrumb: ComponentClass.composite,
  Button: ComponentClass.primitive,
  Card: ComponentClass.composite,
  Carousel: ComponentClass.composite,
  Checkbox: ComponentClass.primitive,
  Dialog: ComponentClass.composite,
  Divider: ComponentClass.primitive,
  EmptyState: ComponentClass.composite,
  InlineMessage: ComponentClass.composite,
  IconButton: ComponentClass.primitive,
  Link: ComponentClass.primitive,
  Menu: ComponentClass.composite,
  Pagination: ComponentClass.composite,
  PasswordInput: ComponentClass.primitive,
  Popover: ComponentClass.composite,
  ProgressBar: ComponentClass.primitive,
  RadioGroup: ComponentClass.primitive,
  Navbar: ComponentClass.shell,
  ScrollIndicator: ComponentClass.composite,

  Select: ComponentClass.composite,
  Sidebar: ComponentClass.shell,
  Skeleton: ComponentClass.primitive,
  Range: ComponentClass.primitive,
  Spinner: ComponentClass.primitive,
  ToggleButton: ComponentClass.composite,
  Stepper: ComponentClass.composite,
  Tabs: ComponentClass.composite,
  Tag: ComponentClass.composite,
  TextArea: ComponentClass.primitive,
  TextInput: ComponentClass.primitive,
  Flag: ComponentClass.composite,
  Switch: ComponentClass.primitive,
  Tooltip: ComponentClass.composite,
}

const DEPENDENCY_MAP: Record<string, string[]> = {
  accordion: ['button', 'icon_button'],
  alert: ['link'],
  appbar: ['button', 'icon_button', 'link', 'avatar', 'menu', 'text_input'],
  avatar: [],
  avatar_group: ['avatar'],
  badge: [],
  breadcrumb: ['link', 'icon_button'],
  button: [],
  card: ['button', 'link', 'tag', 'badge', 'skeleton'],
  carousel: ['icon_button'],
  checkbox: [],
  dialog: ['popover', 'button', 'icon_button'],
  divider: [],
  empty_state: ['button', 'icon_button'],
  icon_button: [],
  inline_message: [],
  link: [],
  menu: ['button', 'icon_button'],
  pagination: ['button', 'icon_button'],
  password_input: ['text_input', 'icon_button'],
  popover: ['button'],
  progress_bar: [],
  radio_group: [],
  navbar: ['link', 'button', 'icon_button'],
  scroll_indicator: ['progress_bar', 'link'],

  select: ['text_input', 'popover'],
  sidebar: ['divider', 'avatar', 'icon_button'],
  skeleton: [],
  range: [],
  spinner: [],
  toggle_button: [],
  stepper: ['button'],
  tabs: ['button'],
  tag: [],
  text_area: [],
  text_input: [],
  flag: ['button', 'icon_button', 'link'],
  switch: [],
  tooltip: [],
}

// ── Helpers ───────────────────────────────────────────────────────

/** PascalCase → snake_case key for internal use */
function toSnakeCase(name: string): string {
  return name
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .toLowerCase()
}

/** PascalCase → "Title Case" label with spaces */
function toLabel(name: string): string {
  return name.replace(/([a-z])([A-Z])/g, '$1 $2')
}

/** Convert anatomy states array into ComponentVariant[] */
function statesToVariants(states: string[]): ComponentVariant[] {
  if (!states || states.length === 0) {
    return [{ name: 'default', description: 'Default state' }]
  }
  return states.map(s => ({
    name: s,
    description: s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
  }))
}

/** Estimate default sizes based on component type */
function estimateSizes(key: string): ComponentSize[] {
  // Components with no visual height
  const noHeight = ['divider', 'progress_bar', 'skeleton']
  if (noHeight.includes(key)) {
    return [{ name: 'md', height: 0, padding: 0, fontSize: 0 }]
  }

  // Small inline components
  const small = ['checkbox', 'radio_group', 'spinner', 'badge', 'tag']
  if (small.includes(key)) {
    return [{ name: 'md', height: 24, padding: 0, fontSize: 14 }]
  }

  // Large container components
  const large = ['card', 'dialog']
  if (large.includes(key)) {
    return [
      { name: 'md', height: 200, padding: 24, fontSize: 14 },
      { name: 'sm', height: 160, padding: 16, fontSize: 14 },
    ]
  }

  // Standard input/button height
  return [
    { name: 'md', height: 40, padding: 16, fontSize: 14 },
    { name: 'sm', height: 36, padding: 12, fontSize: 13 },
  ]
}

/** Estimate MCP operations needed to build the component */
function estimateOps(states: string[], key: string): number {
  const stateCount = Math.max(states.length, 1)
  // Base ops for primitive (3-7) + per-state showcase ops (3 each)
  const base = key === 'button' ? 200 : 6
  return base + stateCount * 3
}

interface ComponentIndexEntry {
  key: string
  name: string
  category: ComponentCategory
}

interface ComponentIndexTier {
  id: string
  label: string
  components: ComponentIndexEntry[]
}

interface ComponentAnatomyIndexPayload {
  tiers: ComponentIndexTier[]
}

// ── Build Specs from Anatomy Index ────────────────────────────────

const anatomyIndex = componentAnatomyIndex as ComponentAnatomyIndexPayload
const tierEntries = anatomyIndex.tiers ?? []
const entries: Array<ComponentIndexEntry & { tierId: string; tierLabel: string }> = tierEntries.flatMap((tier) =>
  tier.components.map((component) => ({
    ...component,
    tierId: tier.id,
    tierLabel: tier.label,
  })),
)

export const COMPONENT_SPECS: ComponentSpec[] = entries.map(
  (entry) => {
    const key = entry.key || toSnakeCase(entry.name)

    return {
      key,
      label: toLabel(entry.name),
      category: entry.category ?? CATEGORY_MAP[entry.name] ?? ComponentCategory.layout,
      class: CLASS_MAP[entry.name] ?? ComponentClass.primitive,
      description: `${entry.tierLabel} primitive`,
      variants: statesToVariants([]),
      sizes: estimateSizes(key),
      dependencies: DEPENDENCY_MAP[key] ?? [],
      tokenDependencies: [],
      estimatedOps: estimateOps([], key),
    }
  },
)

export const ALL_COMPONENT_KEYS = COMPONENT_SPECS.map(s => s.key)
export const PRIMITIVE_COMPONENT_KEYS = COMPONENT_SPECS
  .filter((spec) => spec.class === ComponentClass.primitive)
  .map((spec) => spec.key)

export const COMPONENT_TIERS = tierEntries.map((tier) => ({
  id: tier.id,
  label: tier.label,
  componentKeys: tier.components.map((component) => component.key),
}))
