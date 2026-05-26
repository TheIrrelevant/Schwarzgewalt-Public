/**
 * @file Registry that reads static component token mappings from Library JSON files
 * @module core/tokens/component-token-registry
 * @category core
 *
 * Single source for component alias tokens. Step 2 uses this to create
 * Figma alias variables. Step 4 builders import JSON directly for bind calls.
 */

import type { ResolvedComponentAliasToken } from '../../types/component-tokens'
import type { ComponentTokenMap } from '../../types/component-token-map'
import badgeTokensJson from '../../../Library/Component Tokens/Tier-0/badge-tokens.json'
import avatarTokensJson from '../../../Library/Component Tokens/Tier-0/avatar-tokens.json'
import dividerTokensJson from '../../../Library/Component Tokens/Tier-0/divider-tokens.json'
import spinnerTokensJson from '../../../Library/Component Tokens/Tier-0/spinner-tokens.json'
import skeletonTokensJson from '../../../Library/Component Tokens/Tier-0/skeleton-tokens.json'
import progressBarTokensJson from '../../../Library/Component Tokens/Tier-0/progress-bar-tokens.json'
import tagTokensJson from '../../../Library/Component Tokens/Tier-0/tag-tokens.json'
import buttonTokensJson from '../../../Library/Component Tokens/Tier-1/button-tokens.json'
import iconButtonTokensJson from '../../../Library/Component Tokens/Tier-1/icon-button-tokens.json'
import linkTokensJson from '../../../Library/Component Tokens/Tier-1/link-tokens.json'
import switchTokensJson from '../../../Library/Component Tokens/Tier-1/switch-tokens.json'
import checkboxTokensJson from '../../../Library/Component Tokens/Tier-2/checkbox-tokens.json'
import radioTokensJson from '../../../Library/Component Tokens/Tier-2/radio-tokens.json'
import textInputTokensJson from '../../../Library/Component Tokens/Tier-3/text-input-tokens.json'
import textAreaTokensJson from '../../../Library/Component Tokens/Tier-3/text-area-tokens.json'
import rangeTokensJson from '../../../Library/Component Tokens/Tier-3/range-tokens.json'
import alertTokensJson from '../../../Library/Component Tokens/Tier-4/alert-tokens.json'

import flagTokensJson from '../../../Library/Component Tokens/Tier-4/flag-tokens.json'
import popoverTokensJson from '../../../Library/Component Tokens/Tier-4/popover-tokens.json'
import tooltipTokensJson from '../../../Library/Component Tokens/Tier-4/tooltip-tokens.json'
import avatarGroupTokensJson from '../../../Library/Component Tokens/Tier-4/avatar-group-tokens.json'
import breadcrumbTokensJson from '../../../Library/Component Tokens/Tier-4/breadcrumb-tokens.json'
import tabsTokensJson from '../../../Library/Component Tokens/Tier-4/tabs-tokens.json'
import stepperTokensJson from '../../../Library/Component Tokens/Tier-4/stepper-tokens.json'
import paginationTokensJson from '../../../Library/Component Tokens/Tier-4/pagination-tokens.json'
import emptyStateTokensJson from '../../../Library/Component Tokens/Tier-4/empty-state-tokens.json'
import inlineMessageTokensJson from '../../../Library/Component Tokens/Tier-4/inline-message-tokens.json'
import cardTokensJson from '../../../Library/Component Tokens/Tier-4/card-tokens.json'
import scrollIndicatorTokensJson from '../../../Library/Component Tokens/Tier-4/scroll-indicator-tokens.json'
import dialogTokensJson from '../../../Library/Component Tokens/Tier-5/dialog-tokens.json'
import menuTokensJson from '../../../Library/Component Tokens/Tier-5/menu-tokens.json'
import selectTokensJson from '../../../Library/Component Tokens/Tier-5/select-tokens.json'
import toggleButtonTokensJson from '../../../Library/Component Tokens/Tier-1/toggle-button-tokens.json'
import navItemTokensJson from '../../../Library/Component Tokens/Tier-6/nav-item-tokens.json'
import appbarTokensJson from '../../../Library/Component Tokens/Tier-6/appbar-tokens.json'
import navbarTokensJson from '../../../Library/Component Tokens/Tier-6/navbar-tokens.json'

const COMPONENT_TOKEN_MAPS: ComponentTokenMap[] = [
  badgeTokensJson as ComponentTokenMap,
  avatarTokensJson as ComponentTokenMap,
  dividerTokensJson as ComponentTokenMap,
  spinnerTokensJson as ComponentTokenMap,
  skeletonTokensJson as ComponentTokenMap,
  progressBarTokensJson as ComponentTokenMap,
  tagTokensJson as ComponentTokenMap,
  buttonTokensJson as ComponentTokenMap,
  iconButtonTokensJson as ComponentTokenMap,
  linkTokensJson as ComponentTokenMap,
  switchTokensJson as ComponentTokenMap,
  checkboxTokensJson as unknown as ComponentTokenMap,
  radioTokensJson as unknown as ComponentTokenMap,
  textInputTokensJson as unknown as ComponentTokenMap,
  textAreaTokensJson as unknown as ComponentTokenMap,
  rangeTokensJson as unknown as ComponentTokenMap,
  alertTokensJson as unknown as ComponentTokenMap,
  flagTokensJson as unknown as ComponentTokenMap,
  popoverTokensJson as ComponentTokenMap,
  tooltipTokensJson as ComponentTokenMap,
  avatarGroupTokensJson as unknown as ComponentTokenMap,
  breadcrumbTokensJson as unknown as ComponentTokenMap,
  tabsTokensJson as unknown as ComponentTokenMap,
  stepperTokensJson as unknown as ComponentTokenMap,
  paginationTokensJson as unknown as ComponentTokenMap,
  emptyStateTokensJson as unknown as ComponentTokenMap,
  inlineMessageTokensJson as unknown as ComponentTokenMap,
  cardTokensJson as unknown as ComponentTokenMap,
  scrollIndicatorTokensJson as unknown as ComponentTokenMap,
  dialogTokensJson as unknown as ComponentTokenMap,
  menuTokensJson as unknown as ComponentTokenMap,
  selectTokensJson as unknown as ComponentTokenMap,
  toggleButtonTokensJson as unknown as ComponentTokenMap,
  navItemTokensJson as unknown as ComponentTokenMap,
  appbarTokensJson as unknown as ComponentTokenMap,
  navbarTokensJson as unknown as ComponentTokenMap,
]

const TOKEN_MAP_BY_KEY = new Map<string, ComponentTokenMap>(
  COMPONENT_TOKEN_MAPS.map((map) => [map.componentKey, map]),
)

export function getComponentTokenMap(componentKey: string): ComponentTokenMap | null {
  return TOKEN_MAP_BY_KEY.get(normalizeKey(componentKey)) ?? null
}

export function buildAliasTokensFromLibrary(
  selectedComponentKeys: string[],
): ResolvedComponentAliasToken[] {
  const tokens: ResolvedComponentAliasToken[] = []

  for (const key of selectedComponentKeys) {
    const map = getComponentTokenMap(key)
    if (!map) {
      continue
    }

    for (const [aliasName, systemToken] of Object.entries(map.aliases)) {
      tokens.push({
        componentKey: map.componentKey,
        name: aliasName,
        aliasOf: systemToken,
        resolvedType: inferResolvedType(aliasName),
        scopes: inferScopes(aliasName),
        source: inferSource(aliasName),
      })
    }
  }

  return tokens
}

function inferResolvedType(aliasName: string): 'COLOR' | 'FLOAT' | 'STRING' {
  // Use last segment of path for type inference to avoid false matches
  // e.g. "badge/max-value/subtle/fill" -> last segment is "fill" (COLOR)
  // e.g. "toggle-button/size/sm/icon-size" -> last segment is "icon-size" (FLOAT)
  const lastSegment = aliasName.split('/').pop() ?? aliasName

  // Numeric dimension tokens — last segment determines type
  const floatSuffixes = [
    'icon-size', 'border-width', 'stroke-width',
    'padding', 'padding-x', 'padding-y',
    'gap', 'height', 'width', 'size',
    'radius', 'spacing',
    'min-height', 'max-height', 'min-width', 'max-width',
  ]
  if (floatSuffixes.includes(lastSegment) || floatSuffixes.some((s) => lastSegment.endsWith('-' + s))) {
    return 'FLOAT'
  }

  // Color tokens
  const colorSuffixes = ['fill', 'text', 'border', 'focus-ring', 'color', 'shadow']
  if (colorSuffixes.includes(lastSegment)) {
    return 'COLOR'
  }

  return 'COLOR'
}

function inferScopes(aliasName: string): string[] {
  const lastSegment = aliasName.split('/').pop() ?? aliasName

  switch (lastSegment) {
    case 'fill': return ['SHAPE_FILL', 'FRAME_FILL']
    case 'text': return ['TEXT_FILL']
    case 'border-width':
    case 'stroke-width': return ['STROKE_FLOAT']
    case 'border': return ['STROKE_COLOR']
    case 'focus-ring': return ['EFFECT_COLOR']
    case 'icon-size':
    case 'height':
    case 'width':
    case 'size':
    case 'min-height':
    case 'max-height':
    case 'min-width':
    case 'max-width': return ['WIDTH_HEIGHT']
    case 'padding':
    case 'padding-x':
    case 'padding-y': return ['ALL_SCOPES']
    case 'gap':
    case 'spacing': return ['GAP']
    case 'radius': return ['CORNER_RADIUS']
    default: return ['ALL_SCOPES']
  }
}

function inferSource(aliasName: string): 'colorVariant' | 'state' | 'size' | 'shape' {
  if (aliasName.includes('/state/')) return 'state'
  if (aliasName.includes('/size/')) return 'size'
  if (aliasName.includes('/shape/')) return 'shape'
  return 'colorVariant'
}

function normalizeKey(key: string): string {
  return key.replace(/_/g, '-')
}
