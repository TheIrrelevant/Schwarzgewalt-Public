/**
 * @file Predefined color palette presets for wizard selection
 * @module data/color-presets
 * @category data
 */

import type { ColorSelection } from '../types/wizard'

export interface ColorPreset {
  key: string
  label: string
  colors: Partial<ColorSelection>
}

export const COLOR_PRESETS: ColorPreset[] = [
  { key: "kraftreich", label: "Kraftreich", colors: { primary: "#222121", secondary: "#F9FEFF", accent: "#E2E7E9", background: "#A5A5A8" } },
  { key: "indigo_violet", label: "Indigo & Violet", colors: { primary: "#6366F1", secondary: "#8B5CF6", accent: "#F59E0B" } },
  { key: "blue_slate", label: "Blue & Slate", colors: { primary: "#3B82F6", secondary: "#64748B", accent: "#F97316" } },
  { key: "rose_pink", label: "Rose & Pink", colors: { primary: "#F43F5E", secondary: "#EC4899", accent: "#8B5CF6" } },
  { key: "emerald_teal", label: "Emerald & Teal", colors: { primary: "#10B981", secondary: "#14B8A6", accent: "#F59E0B" } },
  { key: "amber_orange", label: "Amber & Orange", colors: { primary: "#F59E0B", secondary: "#F97316", accent: "#6366F1" } },
  { key: "cyan_sky", label: "Cyan & Sky", colors: { primary: "#06B6D4", secondary: "#0EA5E9", accent: "#F43F5E" } },
  { key: "neutral_mono", label: "Neutral Mono", colors: { primary: "#111111", secondary: "#6B7280", accent: "#3B82F6" } },
  { key: "midnight_gold", label: "Midnight & Gold", colors: { primary: "#1E3A5F", secondary: "#2563EB", accent: "#D4A017" } },
]
