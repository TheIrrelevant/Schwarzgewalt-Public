/**
 * @file Fixed-layout iconography schematic specification builder for Step 3
 * @module engine/step3/schematic-iconography
 * @category engine
 * @last-updated 2026-03-07T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added iconography schematic builder
 */

import type { IconCategorySectionSpec, IconographySchematicSpec, IconReferenceSpec } from './types'

const ICON_GROUPS = [
  {
    id: 'navigation',
    title: 'Navigation',
    description: 'Directional, menu, and routing icons used across web shells and mobile tab flows.',
    icons: [
      'house', 'menu', 'x', 'chevron-left', 'chevron-right', 'chevron-down', 'chevron-up', 'arrow-left',
      'arrow-right', 'arrow-up', 'arrow-down', 'corner-up-left', 'external-link', 'move', 'maximize', 'minimize',
    ],
  },
  {
    id: 'actions',
    title: 'Actions',
    description: 'Primary controls for create, edit, save, share, refresh, and destructive tasks.',
    icons: [
      'search', 'plus', 'minus', 'check', 'circle-x', 'pencil', 'trash-2', 'copy',
      'download', 'upload', 'share-2', 'save', 'refresh-cw', 'rotate-ccw', 'log-in', 'log-out',
    ],
  },
  {
    id: 'communication',
    title: 'Communication',
    description: 'Messaging, contact, and notification symbols for inbox, chat, and alert surfaces.',
    icons: [
      'mail', 'message-circle', 'message-square', 'phone', 'video', 'bell', 'bell-off', 'at-sign',
      'inbox', 'paperclip', 'send', 'mic',
    ],
  },
  {
    id: 'media',
    title: 'Media',
    description: 'Playback and capture icons for content feeds, stories, reels, and media pickers.',
    icons: [
      'image', 'camera', 'film', 'play', 'pause', 'volume-2', 'volume-x', 'mic-off',
      'music', 'headphones', 'gallery-horizontal', 'audio-waveform',
    ],
  },
  {
    id: 'users-social',
    title: 'Users & Social',
    description: 'Identity, community, and engagement icons for profiles, reactions, and social states.',
    icons: [
      'user', 'users', 'user-plus', 'user-check', 'heart', 'thumbs-up', 'thumbs-down', 'star',
      'bookmark', 'flag', 'award', 'user-search',
    ],
  },
  {
    id: 'data-content',
    title: 'Data & Content',
    description: 'Document, analytics, and content-management icons for dashboards and admin tooling.',
    icons: [
      'file', 'file-text', 'folder', 'folder-open', 'clipboard', 'archive', 'database', 'chart-column',
      'chart-pie', 'trending-up', 'trending-down', 'activity', 'calendar', 'clock', 'table', 'list',
    ],
  },
  {
    id: 'interface',
    title: 'Interface',
    description: 'Control-surface icons for filters, toggles, views, visibility, and settings.',
    icons: [
      'settings', 'sliders-horizontal', 'toggle-left', 'funnel', 'grid-2x2', 'layout-grid', 'columns-3', 'layers',
      'eye', 'eye-off', 'lock', 'lock-open', 'shield', 'key', 'link', 'tag',
    ],
  },
  {
    id: 'devices-tech',
    title: 'Devices & Tech',
    description: 'Cross-device and technical icons for responsive products, cloud tooling, and developer UI.',
    icons: [
      'monitor', 'smartphone', 'tablet', 'wifi', 'wifi-off', 'bluetooth', 'cpu', 'hard-drive',
      'cloud', 'cloud-off', 'globe', 'code', 'terminal', 'webhook', 'server', 'component',
    ],
  },
  {
    id: 'commerce',
    title: 'Commerce',
    description: 'Transaction and fulfillment icons for carts, checkout, billing, and product delivery.',
    icons: [
      'shopping-cart', 'shopping-bag', 'credit-card', 'dollar-sign', 'percent', 'receipt', 'package', 'truck',
      'store', 'wallet', 'badge-percent', 'badge-dollar-sign',
    ],
  },
  {
    id: 'status-feedback',
    title: 'Status & Feedback',
    description: 'Validation, warning, loading, and system-state icons for flags, forms, and banners.',
    icons: [
      'circle-check', 'triangle-alert', 'circle-alert', 'info', 'loader', 'ban', 'circle-dot', 'zap',
      'badge-info', 'badge-alert', 'badge-check', 'badge-x',
    ],
  },
  {
    id: 'maps-location',
    title: 'Maps & Location',
    description: 'Wayfinding icons for maps, address capture, delivery, and travel-oriented mobile views.',
    icons: [
      'map-pin', 'map', 'navigation', 'compass', 'locate', 'route', 'car', 'plane',
      'train-front', 'bike', 'parking-circle', 'map-pinned',
    ],
  },
] as const

export function buildIconographySchematicSpec(
  position = { x: 4500, y: 0 },
): IconographySchematicSpec {
  const categories = ICON_GROUPS.map((group, groupIndex) => ({
    id: group.id,
    title: group.title,
    description: group.description,
    rows: [
      {
        id: `${group.id}-row-1`,
        icons: group.icons.map((name, iconIndex) => ({
          id: `${group.id}-icon-${groupIndex + 1}-${iconIndex + 1}`,
          name,
        })),
      },
    ],
  }))

  const totalIcons = categories.reduce(
    (sum, category) => sum + category.rows.reduce((rowSum, row) => rowSum + row.icons.length, 0),
    0,
  )

  return {
    pageName: '04 — Iconography',
    frameName: 'Iconography Schematic',
    position,
    header: {
      sectionNumber: '04',
      title: 'Iconography',
      description: 'Lucide local components grouped for the essential web and mobile application surface area. The set stays structurally consistent while size and labeling stay token-led.',
    },
    iconSizeToken: 'icon-lg',
    strokeToken: 'icon-stroke-bold',
    categories,
    footerBadge: {
      label: `${totalIcons} essential icons / ${categories.length} categories`,
    },
  }
}

export function countIconographyCategories(): number {
  return ICON_GROUPS.length
}

export function countIconographyIcons(categories: IconCategorySectionSpec[]): number {
  return categories.reduce((sum, category) => sum + category.rows.reduce((rowSum, row) => rowSum + row.icons.length, 0), 0)
}

export function flattenIconReferences(categories: IconCategorySectionSpec[]): IconReferenceSpec[] {
  return categories.flatMap((category) => category.rows.flatMap((row) => row.icons))
}
