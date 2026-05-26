/**
 * @file Design system style presets and aesthetic profiles
 * @module data/style-presets
 * @category data
 */

import type { ColorSelection, TypographySelection, SpacingSelection } from '../types/wizard'

export interface StylePreset {
  key: string
  label: string
  description: string
  mood: string
  colors: Partial<ColorSelection>
  typography: Partial<TypographySelection>
  spacing: Partial<SpacingSelection>
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    key: "minimal_light",
    label: "Minimal Light",
    description: "Clean surfaces, generous whitespace, subtle hierarchy",
    mood: "Quiet precision",
    colors: {
      primary: "#111111", secondary: "#6B7280", accent: "#3B82F6",
      background: "#FFFFFF", foreground: "#111111",
      border: "#E5E7EB",
    },
    typography: { headingFont: "Inter", bodyFont: "Inter", monoFont: "JetBrains Mono", scalePreset: "default" },
    spacing: { baseUnit: 8, radiusSm: 4, radiusMd: 8, radiusLg: 12, radiusXl: 16 },
  },
  {
    key: "minimal_dark",
    label: "Minimal Dark",
    description: "Shadow as structure, luminous text on deep canvas",
    mood: "Shadow as structure",
    colors: {
      primary: "#F9FEFF", secondary: "#94A3B8", accent: "#818CF8",
      background: "#0F172A", foreground: "#F8FAFC",
      border: "#334155",
    },
    typography: { headingFont: "Inter", bodyFont: "Inter", monoFont: "JetBrains Mono", scalePreset: "default" },
    spacing: { baseUnit: 8, radiusSm: 4, radiusMd: 8, radiusLg: 12, radiusXl: 16 },
  },
  {
    key: "warm_editorial",
    label: "Warm Editorial",
    description: "Serif headlines, warm tones, editorial luxury",
    mood: "Cultured warmth",
    colors: {
      primary: "#92400E", secondary: "#78350F", accent: "#D97706",
      background: "#FFFBEB", foreground: "#1C1917",
      border: "#FDE68A",
    },
    typography: { headingFont: "Cormorant Garamond", bodyFont: "Source Sans 3", monoFont: "JetBrains Mono", scalePreset: "spacious" },
    spacing: { baseUnit: 8, radiusSm: 2, radiusMd: 6, radiusLg: 12, radiusXl: 20 },
  },
  {
    key: "bold_startup",
    label: "Bold Startup",
    description: "Vibrant gradients, bold type, confident presence",
    mood: "Confident momentum",
    colors: {
      primary: "#6366F1", secondary: "#8B5CF6", accent: "#F59E0B",
      background: "#FFFFFF", foreground: "#111827",
      border: "#E5E7EB",
    },
    typography: { headingFont: "Plus Jakarta Sans", bodyFont: "Inter", monoFont: "Fira Code", scalePreset: "default" },
    spacing: { baseUnit: 8, radiusSm: 6, radiusMd: 12, radiusLg: 16, radiusXl: 24 },
  },
  {
    key: "neo_brutalist",
    label: "Neo Brutalist",
    description: "Heavy borders, raw shapes, anti-design energy",
    mood: "Controlled chaos",
    colors: {
      primary: "#000000", secondary: "#FF6B6B", accent: "#FFE66D",
      background: "#FFFFFF", foreground: "#000000",
      border: "#000000",
    },
    typography: { headingFont: "Space Grotesk", bodyFont: "Space Grotesk", monoFont: "Space Mono", scalePreset: "spacious" },
    spacing: { baseUnit: 8, radiusSm: 0, radiusMd: 0, radiusLg: 0, radiusXl: 0 },
  },
  {
    key: "corporate_clean",
    label: "Corporate Clean",
    description: "Trusted blues, systematic spacing, professional clarity",
    mood: "Reliable authority",
    colors: {
      primary: "#1E40AF", secondary: "#3B82F6", accent: "#10B981",
      background: "#FFFFFF", foreground: "#1F2937",
      border: "#D1D5DB",
    },
    typography: { headingFont: "Inter", bodyFont: "Inter", monoFont: "JetBrains Mono", scalePreset: "compact" },
    spacing: { baseUnit: 4, radiusSm: 4, radiusMd: 6, radiusLg: 8, radiusXl: 12 },
  },
]
