/**
 * @file Lightweight font fallback catalog for presets and brand classification
 * @module data/font-catalog
 * @category data
 *
 * This catalog is not the source of truth for Figma typography.
 * It only provides local fallback metadata for presets, branding,
 * and non-live development paths when no Figma font registry is loaded.
 */

export interface FontCatalogEntry {
  name: string
  weights: number[]
  italic: boolean
  variable: boolean
  brand?: boolean
  local?: boolean
}

export const FONT_CATALOG: FontCatalogEntry[] = [
  { name: 'Warbler Deck', weights: [400, 500, 700], italic: true, variable: false, brand: true, local: true },
  { name: 'Avenir', weights: [300, 400, 500, 700, 800], italic: true, variable: false, brand: true, local: true },
  { name: 'Inter', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, variable: true },
  { name: 'JetBrains Mono', weights: [100, 200, 300, 400, 500, 600, 700, 800], italic: true, variable: true },
  { name: 'IBM Plex Mono', weights: [400, 500, 600, 700], italic: true, variable: false },
  { name: 'Cormorant Garamond', weights: [300, 400, 500, 600, 700], italic: true, variable: false },
  { name: 'Source Sans 3', weights: [200, 300, 400, 500, 600, 700, 800, 900], italic: true, variable: true },
  { name: 'Plus Jakarta Sans', weights: [200, 300, 400, 500, 600, 700, 800], italic: true, variable: true },
  { name: 'DM Sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, variable: true },
  { name: 'Fira Code', weights: [300, 400, 500, 600, 700], italic: false, variable: true },
  { name: 'Nunito', weights: [200, 300, 400, 500, 600, 700, 800, 900], italic: true, variable: true },
  { name: 'Lato', weights: [100, 300, 400, 700, 900], italic: true, variable: false },
  { name: 'Source Code Pro', weights: [200, 300, 400, 500, 600, 700, 800, 900], italic: true, variable: true },
  { name: 'Space Grotesk', weights: [300, 400, 500, 600, 700], italic: false, variable: true },
  { name: 'Space Mono', weights: [400, 700], italic: true, variable: false },
  { name: 'Sora', weights: [100, 200, 300, 400, 500, 600, 700, 800], italic: false, variable: true },
]
