/**
 * @file Wizard state types and step definitions
 * @module types/wizard
 * @category type
 */

import type { AvailableFigmaFont } from './figma-fonts'
import type { ProductType, ProductDesignState, ProductSection, ProductPage, ProductDesignPhase } from './product-design'
import { INITIAL_PRODUCT_DESIGN_STATE, createPage, defaultMultiPagePages } from './product-design'
import type { ContentState, SectionRef, SlotTree, SlotValue } from './content'
import { INITIAL_CONTENT_STATE } from './content'
import type { CustomComponentState } from './custom-component'
import { INITIAL_CUSTOM_COMPONENT_STATE } from './custom-component'

export const MainStep = {
  FigmaConnection: 0,
  DesignSystem: 1,
  ProductDesign: 2,
} as const

export type MainStep = (typeof MainStep)[keyof typeof MainStep]

export const MAIN_STEP_LABELS: Record<MainStep, string> = {
  [MainStep.FigmaConnection]: "Figma Connection",
  [MainStep.DesignSystem]: "Design System",
  [MainStep.ProductDesign]: "Product Design",
}

export type DesignSystemPhase = 0 | 1 | 2 | 3 | 4 | 5 | 6

export const DESIGN_SYSTEM_PHASE_LABELS: Record<DesignSystemPhase, string> = {
  0: 'Overview',
  1: 'Color',
  2: 'Typography',
  3: 'Spacing',
  4: 'Components',
  5: 'Generation',
  6: 'Style',
}

export interface DesignSystemState {
  readonly currentPhase: DesignSystemPhase
  readonly completedPhases: ReadonlySet<DesignSystemPhase>
}

export const INITIAL_DESIGN_SYSTEM_STATE: DesignSystemState = {
  currentPhase: 0,
  completedPhases: new Set(),
}

export type TreatmentKey = 'flat' | 'soft' | 'glassmorphism' | 'neumorphism'

export type ThemeMode = 'standard' | 'multi'

export const THEME_MODE_LABELS: Record<ThemeMode, string> = {
  standard: 'Standard Only',
  multi: 'Standard + Light + Dark',
}

export const THEME_MODE_DESCRIPTIONS: Record<ThemeMode, string> = {
  standard: 'Single mode -- your design system tokens as-is',
  multi: 'Three modes in one collection -- Standard, Light (2 steps up), Dark (2 steps down)',
}

export type ColorHarmony = 'analogous' | 'monochromatic' | 'triad' | 'complementary' | 'split-complementary' | 'square' | 'compound' | 'custom'

export const COLOR_HARMONY_LABELS: Record<ColorHarmony, string> = {
  analogous: 'Analogous',
  monochromatic: 'Monochromatic',
  triad: 'Triad',
  complementary: 'Complementary',
  'split-complementary': 'Split Comp.',
  square: 'Square',
  compound: 'Compound',
  custom: 'Custom',
}

export type ColorTone = 'kraftreich' | 'matte' | 'vibrant' | 'pastel' | 'neon' | 'earth' | 'monochrome'

export const COLOR_TONE_LABELS: Record<ColorTone, string> = {
  kraftreich: 'Kraftreich',
  matte: 'Matte',
  vibrant: 'Vibrant',
  pastel: 'Pastel',
  neon: 'Neon',
  earth: 'Earth',
  monochrome: 'Mono',
}

export const COLOR_TONE_DESCRIPTIONS: Record<ColorTone, string> = {
  kraftreich: 'Dark, minimal Kraftreich brand palette',
  matte: 'Soft, desaturated tones with low contrast',
  vibrant: 'Rich, saturated colors with high energy',
  pastel: 'Light, airy tones with gentle warmth',
  neon: 'Electric, high-saturation accent-driven',
  earth: 'Warm, natural tones inspired by organic materials',
  monochrome: 'Grayscale palette with a single accent hue',
}

export interface CoreColors {
  primary: string
  secondary: string
  accent: string
}

export interface ComplementaryColors {
  background: string
  foreground: string
  surface: string
  border: string
  error: string
  warning: string
  success: string
  info: string
}

export interface ColorSelection extends CoreColors, ComplementaryColors {}

export interface TypographySelection {
  headingFont: string
  bodyFont: string
  monoFont: string
  scalePreset: string
}

export interface SpacingSelection {
  baseUnit: number
  radiusNone: number
  radiusSm: number
  radiusMd: number
  radiusLg: number
  radiusXl: number
  radiusPill: number
}

export interface WizardState {
  currentMainStep: MainStep
  confirmedMainSteps: ReadonlySet<MainStep>
  designSystem: DesignSystemState
  figmaChannelId: string
  figmaDesktopConnected: boolean
  figmaConnected: boolean
  figmaConnectionError: string | null
  figmaAvailableFonts: AvailableFigmaFont[]
  figmaFontsLoading: boolean
  figmaFontsError: string | null
  stylePreset: string | null
  selectedDesignSystem: string | null
  selectedLeader: string | null
  colorHarmony: ColorHarmony
  colorTone: ColorTone | null
  accentLocked: boolean
  primaryTouched: boolean
  complementaryOverrides: Partial<ComplementaryColors>
  colors: ColorSelection
  typography: TypographySelection
  spacing: SpacingSelection
  skipStyling: boolean
  selectedThemeMode: ThemeMode
  treatmentScopes: Partial<Record<TreatmentKey, readonly string[]>>
  selectedComponents: string[]
  generatedPrompt: string | null
  generatedTokenJson: string | null
  executionPlan: import('./execution').ExecutionPlan | null
  componentBuildComplete: boolean
  designReady: boolean
  hasExistingDesignSystem: boolean
  productDesign: ProductDesignState
  productType: ProductType | null
  productCategory: string | null
  productName: string
  isOnePage: boolean
  pages: readonly ProductPage[]
  activePageId: string
  content: ContentState
  customComponent: CustomComponentState
}

export type WizardAction =
  | { type: "SET_MAIN_STEP"; step: MainStep }
  | { type: "NEXT_MAIN_STEP" }
  | { type: "PREV_MAIN_STEP" }
  | { type: "CONFIRM_MAIN_STEP"; step: MainStep }
  | { type: "SET_DESIGN_SYSTEM_PHASE"; phase: DesignSystemPhase }
  | { type: "CONFIRM_DESIGN_SYSTEM_PHASE"; phase: DesignSystemPhase }
  | { type: "SET_FIGMA_CHANNEL_ID"; channelId: string }
  | { type: "SET_FIGMA_DESKTOP_CONNECTED"; connected: boolean }
  | { type: "SET_FIGMA_CONNECTED"; connected: boolean }
  | { type: "SET_FIGMA_CONNECTION_ERROR"; error: string | null }
  | { type: "SET_FIGMA_AVAILABLE_FONTS"; fonts: AvailableFigmaFont[] }
  | { type: "SET_FIGMA_FONTS_LOADING"; loading: boolean }
  | { type: "SET_FIGMA_FONTS_ERROR"; error: string | null }
  | { type: "SET_STYLE_PRESET"; preset: string }
  | { type: "SET_DESIGN_SYSTEM"; id: string | null }
  | { type: "SET_LEADER"; name: string | null }
  | { type: "SET_COLOR_HARMONY"; harmony: ColorHarmony }
  | { type: "SET_COLOR_TONE"; tone: ColorTone | null }
  | { type: "SET_ACCENT_LOCKED"; locked: boolean }
  | { type: "SET_COMPLEMENTARY_OVERRIDE"; key: keyof ComplementaryColors; value: string }
  | { type: "RESET_COMPLEMENTARY_OVERRIDE"; key: keyof ComplementaryColors }
  | { type: "RESET_ALL_COMPLEMENTARY_OVERRIDES" }
  | { type: "SET_COLOR"; key: keyof ColorSelection; value: string }
  | { type: "APPLY_COLOR_PRESET"; colors: Partial<ColorSelection> }
  | { type: "SET_HEADING_FONT"; font: string }
  | { type: "SET_BODY_FONT"; font: string }
  | { type: "SET_MONO_FONT"; font: string }
  | { type: "SET_SCALE_PRESET"; preset: string }
  | { type: "APPLY_FONT_PRESET"; typography: Partial<TypographySelection> }
  | { type: "SET_BASE_UNIT"; value: number }
  | { type: "SET_RADIUS"; key: keyof SpacingSelection; value: number }
  | { type: "SET_SKIP_STYLING"; value: boolean }
  | { type: "SET_THEME_MODE"; mode: ThemeMode }
  | { type: "TOGGLE_TREATMENT"; treatment: TreatmentKey }
  | { type: "TOGGLE_COMPONENT_IN_TREATMENT"; treatment: TreatmentKey; componentKey: string }
  | { type: "CLEAR_TREATMENT_SCOPES" }
  | { type: "TOGGLE_COMPONENT"; key: string }
  | { type: "SELECT_ALL_COMPONENTS" }
  | { type: "DESELECT_ALL_COMPONENTS" }
  | { type: "SET_GENERATED_PROMPT"; prompt: string }
  | { type: "SET_GENERATED_TOKEN_JSON"; json: string | null }
  | { type: "SET_EXECUTION_PLAN"; plan: import('./execution').ExecutionPlan }
  | { type: "SET_COMPONENT_BUILD_COMPLETE"; value: boolean }
  | { type: "SET_DESIGN_READY"; value: boolean }
  | { type: "SET_HAS_EXISTING_DESIGN_SYSTEM"; value: boolean }
  | { type: "SET_PRODUCT_DESIGN_PHASE"; phase: ProductDesignPhase }
  | { type: "CONFIRM_PRODUCT_DESIGN_PHASE"; phase: ProductDesignPhase }
  | { type: "SET_PRODUCT_TYPE"; productType: ProductType }
  | { type: "SET_PRODUCT_CATEGORY"; category: string }
  | { type: "SET_PRODUCT_NAME"; name: string }
  | { type: "TOGGLE_ONE_PAGE"; isOnePage: boolean }
  | { type: "ADD_PAGE" }
  | { type: "REMOVE_PAGE"; id: string }
  | { type: "RENAME_PAGE"; id: string; name: string }
  | { type: "SET_ACTIVE_PAGE"; id: string }
  | { type: "SET_PAGE_SECTIONS"; id: string; sections: readonly ProductSection[] }
  | { type: "CONTENT_INIT_ORDER"; order: readonly SectionRef[] }
  | { type: "CONTENT_SET_SECTION"; index: number }
  | { type: "CONTENT_SLOT_TREE_LOADED"; figmaNodeId: string; slotTree: SlotTree }
  | { type: "CONTENT_SET_VALUE"; figmaNodeId: string; slotId: string; value: SlotValue }
  | { type: "CONTENT_APPLY_REQUEST"; figmaNodeId: string }
  | { type: "CONTENT_APPLY_SUCCESS"; figmaNodeId: string }
  | { type: "CONTENT_APPLY_ERROR"; figmaNodeId: string; error: string }
  | { type: "SET_CUSTOM_COMPONENT_HTML"; html: string }
  | { type: "SET_CUSTOM_COMPONENT_CSS"; css: string }
  | { type: "SET_CUSTOM_COMPONENT_SYSTEM_TOKENS"; tokens: import('./custom-component').CustomComponentState['systemTokens'] }
  | { type: "SET_CUSTOM_COMPONENT_SYSTEM_TOKENS_LOADING"; loading: boolean }
  | { type: "SET_CUSTOM_COMPONENT_SYSTEM_TOKENS_ERROR"; error: string | null }
  | { type: "SET_CUSTOM_COMPONENT_TEXT_STYLES"; styles: import('./custom-component').CustomComponentState['textStyles'] }
  | { type: "SET_CUSTOM_COMPONENT_TOKEN_OVERRIDE"; key: string; value: import('./custom-component').TokenOverrideValue | null }
  | { type: "CLEAR_CUSTOM_COMPONENT_TOKEN_OVERRIDES" }
  | { type: "SET_CUSTOM_COMPONENT_TEXT_STYLE_OVERRIDE"; key: string; styleId: string | null }
  | { type: "CLEAR_CUSTOM_COMPONENT_TEXT_STYLE_OVERRIDES" }
  | { type: "SET_CUSTOM_COMPONENT_ELEVATION_TOKENS"; tokens: import('./custom-component').DiscoveredElevationTokens | null }
  | { type: "SET_CUSTOM_COMPONENT_ELEVATION_OVERRIDE"; key: string; presetKey: string | null }
  | { type: "CLEAR_CUSTOM_COMPONENT_ELEVATION_OVERRIDES" }
  | { type: "SET_CUSTOM_COMPONENT_ELEVATION_PROPERTY_OVERRIDE"; key: string; variableId: string | null }
  | { type: "CLEAR_CUSTOM_COMPONENT_ELEVATION_PROPERTY_OVERRIDES" }
  | { type: "RESET"  }

export const DEFAULT_COLORS: ColorSelection = {
  primary: "#6366F1", secondary: "#8B5CF6", accent: "#F59E0B",
  background: "#FFFFFF", foreground: "#111111",
  surface: "#FFFFFF",
  border: "#E5E7EB",
  error: "#EF4444", warning: "#F59E0B", success: "#22C55E", info: "#3B82F6",
}

export const DEFAULT_TYPOGRAPHY: TypographySelection = {
  headingFont: "Inter", bodyFont: "Inter",
  monoFont: "JetBrains Mono", scalePreset: "default",
}

export const DEFAULT_SPACING: SpacingSelection = {
  baseUnit: 8, radiusNone: 0, radiusSm: 4,
  radiusMd: 8, radiusLg: 12, radiusXl: 16, radiusPill: 999,
}

export function isValidChannelId(id: string): boolean {
  return /^[a-z0-9]{6,12}$/.test(id.trim())
}

const INITIAL_PAGE = createPage('Page 1')

export const INITIAL_WIZARD_STATE: WizardState = {
  currentMainStep: MainStep.FigmaConnection,
  confirmedMainSteps: new Set<MainStep>(),
  designSystem: { ...INITIAL_DESIGN_SYSTEM_STATE },
  figmaChannelId: '',
  figmaDesktopConnected: false,
  figmaConnected: false,
  figmaConnectionError: null,
  figmaAvailableFonts: [],
  figmaFontsLoading: false,
  figmaFontsError: null,
  stylePreset: null,
  selectedDesignSystem: null,
  selectedLeader: null,
  colorHarmony: 'custom',
  colorTone: null,
  accentLocked: true,
  primaryTouched: false,
  complementaryOverrides: {},
  colors: { ...DEFAULT_COLORS },
  typography: { ...DEFAULT_TYPOGRAPHY },
  spacing: { ...DEFAULT_SPACING },
  skipStyling: false,
  selectedThemeMode: 'standard',
  treatmentScopes: {},
  selectedComponents: [],
  generatedPrompt: null,
  generatedTokenJson: null,
  executionPlan: null,
  componentBuildComplete: false,
  designReady: false,
  hasExistingDesignSystem: false,
  productDesign: { ...INITIAL_PRODUCT_DESIGN_STATE },
  productType: null,
  productCategory: null,
  productName: '',
  isOnePage: true,
  pages: [INITIAL_PAGE],
  activePageId: INITIAL_PAGE.id,
  content: INITIAL_CONTENT_STATE,
  customComponent: INITIAL_CUSTOM_COMPONENT_STATE,
}

export { defaultMultiPagePages, createPage }
