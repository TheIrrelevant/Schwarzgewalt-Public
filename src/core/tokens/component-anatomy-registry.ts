/**
 * @file Tier 0 component anatomy registry loaded from Library JSON files
 * @module core/tokens/component-anatomy-registry
 * @category core
 */

import avatarAnatomyJson from '../../../Library/Component Anatomy/Tier-0/avatar-anatomy.json'
import badgeAnatomyJson from '../../../Library/Component Anatomy/Tier-0/badge-anatomy.json'
import dividerAnatomyJson from '../../../Library/Component Anatomy/Tier-0/divider-anatomy.json'
import progressBarAnatomyJson from '../../../Library/Component Anatomy/Tier-0/progress-bar-anatomy.json'

import skeletonAnatomyJson from '../../../Library/Component Anatomy/Tier-0/skeleton-anatomy.json'
import tagAnatomyJson from '../../../Library/Component Anatomy/Tier-0/tag-anatomy.json'
import spinnerAnatomyJson from '../../../Library/Component Anatomy/Tier-0/spinner-anatomy.json'
import buttonAnatomyJson from '../../../Library/Component Anatomy/Tier-1/button-anatomy.json'
import iconButtonAnatomyJson from '../../../Library/Component Anatomy/Tier-1/icon-button-anatomy.json'
import linkAnatomyJson from '../../../Library/Component Anatomy/Tier-1/link-anatomy.json'
import switchAnatomyJson from '../../../Library/Component Anatomy/Tier-1/switch-anatomy.json'
import checkboxAnatomyJson from '../../../Library/Component Anatomy/Tier-2/checkbox-anatomy.json'
import radioGroupAnatomyJson from '../../../Library/Component Anatomy/Tier-2/radio-group-anatomy.json'
import textInputAnatomyJson from '../../../Library/Component Anatomy/Tier-3/text-input-anatomy.json'
import passwordInputAnatomyJson from '../../../Library/Component Anatomy/Tier-3/password-input-anatomy.json'
import textAreaAnatomyJson from '../../../Library/Component Anatomy/Tier-3/text-area-anatomy.json'
import rangeAnatomyJson from '../../../Library/Component Anatomy/Tier-3/range-anatomy.json'
import alertAnatomyJson from '../../../Library/Component Anatomy/Tier-4/alert-anatomy.json'
import breadcrumbAnatomyJson from '../../../Library/Component Anatomy/Tier-4/breadcrumb-anatomy.json'
import paginationAnatomyJson from '../../../Library/Component Anatomy/Tier-4/pagination-anatomy.json'

import flagAnatomyJson from '../../../Library/Component Anatomy/Tier-4/flag-anatomy.json'
import popoverAnatomyJson from '../../../Library/Component Anatomy/Tier-4/popover-anatomy.json'
import tooltipAnatomyJson from '../../../Library/Component Anatomy/Tier-4/tooltip-anatomy.json'
import emptyStateAnatomyJson from '../../../Library/Component Anatomy/Tier-4/empty-state-anatomy.json'
import inlineMessageAnatomyJson from '../../../Library/Component Anatomy/Tier-4/inline-message-anatomy.json'
import stepperAnatomyJson from '../../../Library/Component Anatomy/Tier-4/stepper-anatomy.json'
import tabsAnatomyJson from '../../../Library/Component Anatomy/Tier-4/tabs-anatomy.json'
import avatarGroupAnatomyJson from '../../../Library/Component Anatomy/Tier-4/avatar-group-anatomy.json'
import cardAnatomyJson from '../../../Library/Component Anatomy/Tier-4/card-anatomy.json'
import scrollIndicatorAnatomyJson from '../../../Library/Component Anatomy/Tier-4/scroll-indicator-anatomy.json'
import dialogAnatomyJson from '../../../Library/Component Anatomy/Tier-5/dialog-anatomy.json'
import selectAnatomyJson from '../../../Library/Component Anatomy/Tier-5/select-anatomy.json'
import menuAnatomyJson from '../../../Library/Component Anatomy/Tier-5/menu-anatomy.json'
import toggleButtonAnatomyJson from '../../../Library/Component Anatomy/Tier-1/toggle-button-anatomy.json'
import sidebarAnatomyJson from '../../../Library/Component Anatomy/Tier-6/sidebar-anatomy.json'
import appbarAnatomyJson from '../../../Library/Component Anatomy/Tier-6/appbar-anatomy.json'
import navbarAnatomyJson from '../../../Library/Component Anatomy/Tier-6/navbar-anatomy.json'

export interface LibraryComponentAnatomy {
  _metadata?: {
    type?: string
    description?: string
    tier?: string
    source?: string
  }
  componentName: string
  componentKey: string
  componentId: string
  description?: string
  sourceOfTruth?: {
    designSystem?: string
    matchType?: string
    sourceComponent?: string
    note?: string
    references?: string[]
  }
  states: string[]
  variants: Record<string, {
    default: string
    values: string[]
  }>
  slots: Array<{
    name: string
    type: string
    required: boolean
    position: string
    description?: string
  }>
  anatomy: {
    root: {
      element: string
      role?: string
      description?: string
      children?: Record<string, unknown>
    }
  }
}

const TIER0_COMPONENT_ANATOMIES = [
  avatarAnatomyJson,
  badgeAnatomyJson,
  dividerAnatomyJson,
  progressBarAnatomyJson,
  skeletonAnatomyJson,
  spinnerAnatomyJson,
  tagAnatomyJson,
] as LibraryComponentAnatomy[]

const TIER1_COMPONENT_ANATOMIES = [
  buttonAnatomyJson,
  iconButtonAnatomyJson,
  linkAnatomyJson,
  switchAnatomyJson,
  toggleButtonAnatomyJson,
] as LibraryComponentAnatomy[]

const TIER2_COMPONENT_ANATOMIES = [
  checkboxAnatomyJson,
  radioGroupAnatomyJson,
] as LibraryComponentAnatomy[]

const TIER3_COMPONENT_ANATOMIES = [
  textInputAnatomyJson,
  passwordInputAnatomyJson,
  textAreaAnatomyJson,
  rangeAnatomyJson,
] as LibraryComponentAnatomy[]

const TIER4_COMPONENT_ANATOMIES = [
  alertAnatomyJson,
  breadcrumbAnatomyJson,
  paginationAnatomyJson,
  flagAnatomyJson,
  popoverAnatomyJson,
  tooltipAnatomyJson,
  emptyStateAnatomyJson,
  inlineMessageAnatomyJson,
  stepperAnatomyJson,
  tabsAnatomyJson,
  avatarGroupAnatomyJson,
  cardAnatomyJson,
  scrollIndicatorAnatomyJson,
] as LibraryComponentAnatomy[]

const TIER5_COMPONENT_ANATOMIES = [
  dialogAnatomyJson,
  selectAnatomyJson,
  menuAnatomyJson,
] as LibraryComponentAnatomy[]

const TIER6_COMPONENT_ANATOMIES = [
  sidebarAnatomyJson,
  appbarAnatomyJson,
  navbarAnatomyJson,
] as LibraryComponentAnatomy[]

const ALL_COMPONENT_ANATOMIES = [
  ...TIER0_COMPONENT_ANATOMIES,
  ...TIER1_COMPONENT_ANATOMIES,
  ...TIER2_COMPONENT_ANATOMIES,
  ...TIER3_COMPONENT_ANATOMIES,
  ...TIER4_COMPONENT_ANATOMIES,
  ...TIER5_COMPONENT_ANATOMIES,
  ...TIER6_COMPONENT_ANATOMIES,
]

export const COMPONENT_ANATOMY_REGISTRY = new Map(
  ALL_COMPONENT_ANATOMIES.map((anatomy) => [normalizeComponentKey(anatomy.componentKey), anatomy]),
)

export function getComponentAnatomy(componentKey: string): LibraryComponentAnatomy | null {
  return COMPONENT_ANATOMY_REGISTRY.get(normalizeComponentKey(componentKey)) ?? null
}

function normalizeComponentKey(componentKey: string): string {
  return componentKey.replace(/_/g, '-')
}
