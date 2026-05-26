/**
 * @file Wizard state reducer and dispatch logic
 * @module components/use-wizard-reducer
 * @category wizard
 */

import { useReducer } from 'react'
import type { WizardState, WizardAction, ColorSelection, ComplementaryColors, TypographySelection, SpacingSelection, TreatmentKey } from '../types/wizard'
import { MainStep, INITIAL_WIZARD_STATE, DEFAULT_COLORS, DEFAULT_TYPOGRAPHY, DEFAULT_SPACING, createPage } from '../types/wizard'
import type { SectionContentEntry } from '../types/content'
import { INITIAL_SECTION_CONTENT_ENTRY } from '../types/content'
import { MAX_PAGES } from '../types/product-design'
import { isMainStepReady } from '../core/validation/validation'
import { STYLE_PRESETS } from '../data/style-presets'
import { ALL_COMPONENT_KEYS, COMPONENT_SPECS } from '../data/component-specs'
import { generateComplementaryColors, harmonyToCoreColors, generateAutoAccent } from '../core/theming/color-utils'
import { isFontAvailable } from '../core/tokens/font-lookup'

const MONO_PATTERN = /mono|code|courier|console|terminal/i
const COMPONENT_SPEC_MAP = new Map(COMPONENT_SPECS.map((spec) => [spec.key, spec]))

function collectDependencies(key: string, bucket = new Set<string>()): Set<string> {
  const spec = COMPONENT_SPEC_MAP.get(key)
  if (!spec) return bucket

  for (const dependency of spec.dependencies) {
    if (bucket.has(dependency)) continue
    bucket.add(dependency)
    collectDependencies(dependency, bucket)
  }

  return bucket
}

function selectComponentWithDependencies(selected: string[], key: string): string[] {
  const next = new Set(selected)
  next.add(key)
  collectDependencies(key).forEach((dependency) => next.add(dependency))
  return ALL_COMPONENT_KEYS.filter((componentKey) => next.has(componentKey))
}

function removeComponentAndDependents(selected: string[], key: string): string[] {
  const next = new Set(selected)
  next.delete(key)

  let changed = true
  while (changed) {
    changed = false
    for (const componentKey of [...next]) {
      const spec = COMPONENT_SPEC_MAP.get(componentKey)
      if (!spec) continue

      const hasMissingDependency = spec.dependencies.some((dependency) => !next.has(dependency))
      if (hasMissingDependency) {
        next.delete(componentKey)
        changed = true
      }
    }
  }

  return ALL_COMPONENT_KEYS.filter((componentKey) => next.has(componentKey))
}

function pickFallbackFont(state: WizardState, role: 'heading' | 'body' | 'mono'): string {
  const defaults = {
    heading: DEFAULT_TYPOGRAPHY.headingFont,
    body: DEFAULT_TYPOGRAPHY.bodyFont,
    mono: DEFAULT_TYPOGRAPHY.monoFont,
  }

  const desiredDefault = defaults[role]
  if (isFontAvailable(desiredDefault, state.figmaAvailableFonts)) {
    return desiredDefault
  }

  const matchingRoleFonts = state.figmaAvailableFonts
    .map((font) => font.family)
    .filter((family) => role === 'mono' ? MONO_PATTERN.test(family) : !MONO_PATTERN.test(family))

  return matchingRoleFonts[0] ?? state.figmaAvailableFonts[0]?.family ?? desiredDefault
}

function sanitizeTypographySelection(
  typography: Partial<TypographySelection>,
  state: WizardState,
): TypographySelection {
  const next = {
    ...state.typography,
    ...typography,
  }

  if (state.figmaAvailableFonts.length === 0) {
    return next
  }

  return {
    ...next,
    headingFont: isFontAvailable(next.headingFont, state.figmaAvailableFonts) ? next.headingFont : pickFallbackFont(state, 'heading'),
    bodyFont: isFontAvailable(next.bodyFont, state.figmaAvailableFonts) ? next.bodyFont : pickFallbackFont(state, 'body'),
    monoFont: isFontAvailable(next.monoFont, state.figmaAvailableFonts) ? next.monoFont : pickFallbackFont(state, 'mono'),
  }
}

function updateSectionEntry(
  state: WizardState,
  figmaNodeId: string,
  patch: (entry: SectionContentEntry) => SectionContentEntry,
): WizardState {
  const existing = state.content.bySection[figmaNodeId] ?? INITIAL_SECTION_CONTENT_ENTRY
  return {
    ...state,
    content: {
      ...state.content,
      bySection: { ...state.content.bySection, [figmaNodeId]: patch(existing) },
    },
  }
}

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "SET_MAIN_STEP":
      return { ...state, currentMainStep: action.step }

    case "NEXT_MAIN_STEP": {
      if (!isMainStepReady(state, state.currentMainStep)) {
        return state
      }
      const confirmed = new Set(state.confirmedMainSteps)
      confirmed.add(state.currentMainStep)
      return {
        ...state,
        confirmedMainSteps: confirmed,
        currentMainStep: Math.min(state.currentMainStep + 1, MainStep.ProductDesign) as MainStep,
      }
    }

    case "CONFIRM_MAIN_STEP": {
      if (state.confirmedMainSteps.has(action.step)) return state
      const confirmed = new Set(state.confirmedMainSteps)
      confirmed.add(action.step)
      return { ...state, confirmedMainSteps: confirmed }
    }

    case "PREV_MAIN_STEP":
      return {
        ...state,
        currentMainStep: Math.max(state.currentMainStep - 1, MainStep.FigmaConnection) as MainStep,
      }

    case "SET_DESIGN_SYSTEM_PHASE":
      return {
        ...state,
        designSystem: { ...state.designSystem, currentPhase: action.phase },
      }

    case "CONFIRM_DESIGN_SYSTEM_PHASE": {
      const completed = new Set(state.designSystem.completedPhases)
      completed.add(action.phase)
      return {
        ...state,
        designSystem: { ...state.designSystem, completedPhases: completed },
      }
    }

    case "SET_FIGMA_CHANNEL_ID": {
      const confirmed = new Set(state.confirmedMainSteps)
      confirmed.delete(MainStep.FigmaConnection)
      return {
        ...state,
        confirmedMainSteps: confirmed,
        figmaChannelId: action.channelId,
        figmaConnected: false,
        figmaConnectionError: null,
      }
    }

    case "SET_FIGMA_DESKTOP_CONNECTED":
      return {
        ...state,
        figmaDesktopConnected: action.connected,
        figmaConnected: action.connected ? state.figmaConnected : false,
        figmaAvailableFonts: action.connected ? state.figmaAvailableFonts : [],
        figmaFontsLoading: action.connected ? state.figmaFontsLoading : false,
        figmaFontsError: action.connected ? state.figmaFontsError : null,
      }

    case "SET_FIGMA_CONNECTED":
      return {
        ...state,
        figmaConnected: action.connected,
        figmaConnectionError: action.connected ? null : state.figmaConnectionError,
      }

    case "SET_FIGMA_CONNECTION_ERROR":
      return {
        ...state,
        figmaConnectionError: action.error,
        figmaConnected: action.error ? false : state.figmaConnected,
      }

    case "SET_FIGMA_AVAILABLE_FONTS":
      return {
        ...state,
        figmaAvailableFonts: action.fonts,
        typography: sanitizeTypographySelection(state.typography, {
          ...state,
          figmaAvailableFonts: action.fonts,
        }),
      }

    case "SET_FIGMA_FONTS_LOADING":
      return {
        ...state,
        figmaFontsLoading: action.loading,
      }

    case "SET_FIGMA_FONTS_ERROR":
      return {
        ...state,
        figmaFontsError: action.error,
      }

    case "SET_STYLE_PRESET": {
      const preset = STYLE_PRESETS.find(p => p.key === action.preset)
      if (!preset) return { ...state, stylePreset: action.preset }
      return {
        ...state,
        stylePreset: action.preset,
        colors: { ...DEFAULT_COLORS, ...preset.colors } as ColorSelection,
        typography: sanitizeTypographySelection({ ...DEFAULT_TYPOGRAPHY, ...preset.typography }, state),
        spacing: { ...DEFAULT_SPACING, ...preset.spacing } as SpacingSelection,
      }
    }

    case "SET_DESIGN_SYSTEM":
      return { ...state, selectedDesignSystem: action.id }

    case "SET_LEADER":
      return { ...state, selectedLeader: action.name }

    case "SET_COLOR_HARMONY": {
      if (action.harmony === 'custom') {
        return { ...state, colorHarmony: 'custom' }
      }
      const core = harmonyToCoreColors(state.colors.primary, action.harmony)
      const tone = state.colorTone
      if (tone && tone !== 'kraftreich') {
        const generated = generateComplementaryColors(core, tone)
        const merged = { ...generated, ...state.complementaryOverrides }
        return {
          ...state,
          colorHarmony: action.harmony,
          primaryTouched: true,
          colors: { ...state.colors, ...core, ...merged },
        }
      }
      return {
        ...state,
        colorHarmony: action.harmony,
        primaryTouched: true,
        colors: { ...state.colors, ...core },
      }
    }

    case "SET_COLOR_TONE": {
      if (action.tone === null) {
        return { ...state, colorTone: null, complementaryOverrides: {} }
      }
      if (action.tone === 'kraftreich') {
        const kraftreichComplementary: ComplementaryColors = {
          background: "#A5A5A8",
          foreground: "#F9FEFF",
          surface: "#222121",
          border: "#E2E7E9",
          error: "#B33F40",
          warning: "#ED944D",
          success: "#48A14D",
          info: "#6577B3",
        }
        const merged = { ...kraftreichComplementary, ...state.complementaryOverrides }
        return {
          ...state,
          colorTone: action.tone,
          colors: { ...state.colors, ...merged },
        }
      }
      const generated = generateComplementaryColors(state.colors, action.tone)
      const merged = { ...generated, ...state.complementaryOverrides }
      return {
        ...state,
        colorTone: action.tone,
        colors: { ...state.colors, ...merged },
      }
    }

    case "SET_ACCENT_LOCKED":
      if (action.locked) {
        const accent = generateAutoAccent(state.colors.primary, state.colors.secondary)
        return { ...state, accentLocked: true, colors: { ...state.colors, accent } }
      }
      return { ...state, accentLocked: false }

    case "SET_COMPLEMENTARY_OVERRIDE": {
      const overrides = { ...state.complementaryOverrides, [action.key]: action.value }
      return {
        ...state,
        complementaryOverrides: overrides,
        colors: { ...state.colors, [action.key]: action.value },
      }
    }

    case "RESET_COMPLEMENTARY_OVERRIDE": {
      const { [action.key]: _, ...remaining } = state.complementaryOverrides
      let generated: Partial<ComplementaryColors> = {}
      if (state.colorTone === 'kraftreich') {
        generated = {
          background: "#A5A5A8", foreground: "#F9FEFF", surface: "#222121",
          border: "#E2E7E9", error: "#B33F40", warning: "#ED944D",
          success: "#48A14D", info: "#6577B3",
        }
      } else if (state.colorTone) {
        generated = generateComplementaryColors(state.colors, state.colorTone)
      }
      const restoredValue = generated[action.key] ?? state.colors[action.key]
      return {
        ...state,
        complementaryOverrides: remaining,
        colors: { ...state.colors, [action.key]: restoredValue },
      }
    }

    case "RESET_ALL_COMPLEMENTARY_OVERRIDES": {
      let generated: Partial<ComplementaryColors> = {}
      if (state.colorTone === 'kraftreich') {
        generated = {
          background: "#A5A5A8", foreground: "#F9FEFF", surface: "#222121",
          border: "#E2E7E9", error: "#B33F40", warning: "#ED944D",
          success: "#48A14D", info: "#6577B3",
        }
      } else if (state.colorTone) {
        generated = generateComplementaryColors(state.colors, state.colorTone)
      }
      return {
        ...state,
        complementaryOverrides: {},
        colors: { ...state.colors, ...generated },
      }
    }

    case "SET_COLOR": {
      const newColors = { ...state.colors, [action.key]: action.value }
      const isPrimary = action.key === 'primary'
      const isSecondary = action.key === 'secondary'
      const isAccent = action.key === 'accent'
      const isBackground = action.key === 'background'

      if (isBackground && !('surface' in state.complementaryOverrides)) {
        newColors.surface = action.value
      }

      let nextState: WizardState = {
        ...state,
        colors: newColors,
        colorTone: (isPrimary || isSecondary || isAccent) ? null : state.colorTone,
      }

      if (isPrimary) {
        nextState = { ...nextState, primaryTouched: true, colorHarmony: 'custom' as const }
      }
      if (isSecondary) {
        nextState = { ...nextState, colorHarmony: 'custom' as const }
      }
      if (isAccent) {
        nextState = { ...nextState, accentLocked: false, colorHarmony: 'custom' as const }
      }

      if ((isPrimary || isSecondary) && state.accentLocked) {
        const accent = generateAutoAccent(newColors.primary, newColors.secondary)
        nextState = { ...nextState, colors: { ...nextState.colors, accent } }
      }

      return nextState
    }

    case "APPLY_COLOR_PRESET":
      return {
        ...state,
        colors: { ...state.colors, ...action.colors },
        colorHarmony: 'custom',
        primaryTouched: true,
        colorTone: null,
      }

    case "SET_HEADING_FONT":
      return {
        ...state,
        typography: sanitizeTypographySelection({ headingFont: action.font }, state),
      }

    case "SET_BODY_FONT":
      return {
        ...state,
        typography: sanitizeTypographySelection({ bodyFont: action.font }, state),
      }

    case "SET_MONO_FONT":
      return {
        ...state,
        typography: sanitizeTypographySelection({ monoFont: action.font }, state),
      }

    case "SET_SCALE_PRESET":
      return { ...state, typography: { ...state.typography, scalePreset: action.preset } }

    case "APPLY_FONT_PRESET":
      return {
        ...state,
        typography: sanitizeTypographySelection(action.typography, state),
      }

    case "SET_BASE_UNIT":
      return { ...state, spacing: { ...state.spacing, baseUnit: action.value } }

    case "SET_RADIUS":
      return { ...state, spacing: { ...state.spacing, [action.key]: action.value } }

    case "SET_SKIP_STYLING":
      return { ...state, skipStyling: action.value }

    case "SET_THEME_MODE":
      return { ...state, selectedThemeMode: action.mode }

    case "TOGGLE_TREATMENT": {
      const scopes = state.treatmentScopes
      if (action.treatment in scopes) {
        const next = { ...scopes }
        delete next[action.treatment]
        return { ...state, treatmentScopes: next }
      }
      return {
        ...state,
        treatmentScopes: { ...scopes, [action.treatment]: [] },
      }
    }

    case "TOGGLE_COMPONENT_IN_TREATMENT": {
      const { treatment, componentKey } = action
      const next: Partial<Record<TreatmentKey, readonly string[]>> = {}
      let foundInTarget = false
      for (const key of Object.keys(state.treatmentScopes) as TreatmentKey[]) {
        const list = state.treatmentScopes[key] ?? []
        if (key === treatment) {
          const has = list.includes(componentKey)
          foundInTarget = has
          next[key] = has ? list.filter((c) => c !== componentKey) : [...list, componentKey]
        } else {
          // Exclusivity: strip componentKey from any other active treatment.
          next[key] = list.filter((c) => c !== componentKey)
        }
      }
      // If the target treatment wasn't active at all, activate it with this component.
      if (!(treatment in state.treatmentScopes)) {
        next[treatment] = [componentKey]
      } else if (foundInTarget) {
        // Was already there → toggled off above; nothing extra to do.
      }
      return { ...state, treatmentScopes: next }
    }

    case "CLEAR_TREATMENT_SCOPES":
      return { ...state, treatmentScopes: {} }

    case "TOGGLE_COMPONENT": {
      const has = state.selectedComponents.includes(action.key)
      return {
        ...state,
        selectedComponents: has
          ? removeComponentAndDependents(state.selectedComponents, action.key)
          : selectComponentWithDependencies(state.selectedComponents, action.key),
      }
    }

    case "SELECT_ALL_COMPONENTS":
      return { ...state, selectedComponents: [...ALL_COMPONENT_KEYS] }

    case "DESELECT_ALL_COMPONENTS":
      return { ...state, selectedComponents: [] }

    case "SET_GENERATED_PROMPT":
      return { ...state, generatedPrompt: action.prompt }

    case "SET_GENERATED_TOKEN_JSON":
      return { ...state, generatedTokenJson: action.json }

    case "SET_EXECUTION_PLAN":
      return { ...state, executionPlan: action.plan }

    case "SET_COMPONENT_BUILD_COMPLETE":
      return { ...state, componentBuildComplete: action.value }

    case "SET_DESIGN_READY":
      return { ...state, designReady: action.value }

    case "SET_HAS_EXISTING_DESIGN_SYSTEM":
      return { ...state, hasExistingDesignSystem: action.value }

    case "SET_PRODUCT_DESIGN_PHASE":
      return {
        ...state,
        productDesign: { ...state.productDesign, currentPhase: action.phase },
      }

    case "CONFIRM_PRODUCT_DESIGN_PHASE": {
      const completed = new Set(state.productDesign.completedPhases)
      completed.add(action.phase)
      return {
        ...state,
        productDesign: { ...state.productDesign, completedPhases: completed },
      }
    }

    case "SET_PRODUCT_TYPE":
      return {
        ...state,
        productType: action.productType,
        productCategory: null,
        pages: state.pages.map((p) => ({ ...p, sections: [] })),
      }

    case "SET_PRODUCT_CATEGORY":
      return {
        ...state,
        productCategory: action.category,
        pages: state.pages.map((p) => ({ ...p, sections: [] })),
      }

    case "SET_PRODUCT_NAME":
      return { ...state, productName: action.name }

    case "TOGGLE_ONE_PAGE": {
      if (action.isOnePage) {
        const active = state.pages.find((p) => p.id === state.activePageId) ?? state.pages[0]
        return { ...state, isOnePage: true, pages: [active], activePageId: active.id }
      }
      const pages = state.pages.length === 1
        ? [...state.pages, createPage('Page 2'), createPage('Page 3')]
        : state.pages
      return { ...state, isOnePage: false, pages, activePageId: state.activePageId }
    }

    case "ADD_PAGE": {
      if (state.pages.length >= MAX_PAGES) return state
      const newPage = createPage(`Page ${state.pages.length + 1}`)
      return { ...state, pages: [...state.pages, newPage], activePageId: newPage.id }
    }

    case "REMOVE_PAGE": {
      if (state.pages.length <= 1) return state
      const pages = state.pages.filter((p) => p.id !== action.id)
      const activePageId = state.activePageId === action.id ? pages[0].id : state.activePageId
      return { ...state, pages, activePageId }
    }

    case "RENAME_PAGE": {
      const trimmed = action.name.trim()
      if (trimmed.length === 0) return state
      return {
        ...state,
        pages: state.pages.map((p) => p.id === action.id ? { ...p, name: trimmed } : p),
      }
    }

    case "SET_ACTIVE_PAGE": {
      const exists = state.pages.some((p) => p.id === action.id)
      return exists ? { ...state, activePageId: action.id } : state
    }

    case "SET_PAGE_SECTIONS":
      return {
        ...state,
        pages: state.pages.map((p) => p.id === action.id ? { ...p, sections: action.sections } : p),
      }

    case "CONTENT_INIT_ORDER": {
      const validIds = new Set(action.order.map((ref) => ref.figmaNodeId))
      const prunedBySection: Record<string, SectionContentEntry> = {}
      for (const [nodeId, entry] of Object.entries(state.content.bySection)) {
        if (validIds.has(nodeId)) prunedBySection[nodeId] = entry
      }
      return {
        ...state,
        content: {
          currentSectionIndex: 0,
          sectionOrder: action.order,
          bySection: prunedBySection,
        },
      }
    }

    case "CONTENT_SET_SECTION": {
      const max = state.content.sectionOrder.length - 1
      if (max < 0) return state
      const clamped = Math.min(Math.max(action.index, 0), max)
      return { ...state, content: { ...state.content, currentSectionIndex: clamped } }
    }

    case "CONTENT_SLOT_TREE_LOADED":
      return updateSectionEntry(state, action.figmaNodeId, (entry) => ({
        ...entry,
        slotTree: action.slotTree,
        status: 'editing',
        error: undefined,
      }))

    case "CONTENT_SET_VALUE":
      return updateSectionEntry(state, action.figmaNodeId, (entry) => ({
        ...entry,
        values: { ...entry.values, [action.slotId]: action.value },
      }))

    case "CONTENT_APPLY_REQUEST":
      return updateSectionEntry(state, action.figmaNodeId, (entry) => ({
        ...entry,
        status: 'applying',
        error: undefined,
      }))

    case "CONTENT_APPLY_SUCCESS":
      return updateSectionEntry(state, action.figmaNodeId, (entry) => ({
        ...entry,
        status: 'applied',
        error: undefined,
      }))

    case "CONTENT_APPLY_ERROR":
      return updateSectionEntry(state, action.figmaNodeId, (entry) => ({
        ...entry,
        status: 'error',
        error: action.error,
      }))

    case "SET_CUSTOM_COMPONENT_HTML":
      return {
        ...state,
        customComponent: { ...state.customComponent, html: action.html },
      }

    case "SET_CUSTOM_COMPONENT_CSS":
      return {
        ...state,
        customComponent: { ...state.customComponent, css: action.css },
      }

    case "SET_CUSTOM_COMPONENT_SYSTEM_TOKENS":
      return {
        ...state,
        customComponent: { ...state.customComponent, systemTokens: action.tokens },
      }

    case "SET_CUSTOM_COMPONENT_SYSTEM_TOKENS_LOADING":
      return {
        ...state,
        customComponent: { ...state.customComponent, systemTokensLoading: action.loading },
      }

    case "SET_CUSTOM_COMPONENT_SYSTEM_TOKENS_ERROR":
      return {
        ...state,
        customComponent: { ...state.customComponent, systemTokensError: action.error },
      }

    case "SET_CUSTOM_COMPONENT_TEXT_STYLES":
      return {
        ...state,
        customComponent: { ...state.customComponent, textStyles: action.styles },
      }


    case "SET_CUSTOM_COMPONENT_TOKEN_OVERRIDE": {
      const next = { ...state.customComponent.tokenOverrides }
      if (action.value === null) {
        delete next[action.key]
      } else {
        next[action.key] = action.value
      }
      return {
        ...state,
        customComponent: { ...state.customComponent, tokenOverrides: next },
      }
    }

    case "CLEAR_CUSTOM_COMPONENT_TOKEN_OVERRIDES":
      return {
        ...state,
        customComponent: { ...state.customComponent, tokenOverrides: {} },
      }

    case "SET_CUSTOM_COMPONENT_TEXT_STYLE_OVERRIDE": {
      const next = { ...state.customComponent.textStyleOverrides }
      if (action.styleId === null) {
        delete next[action.key]
      } else {
        next[action.key] = action.styleId
      }
      return {
        ...state,
        customComponent: { ...state.customComponent, textStyleOverrides: next },
      }
    }

    case "CLEAR_CUSTOM_COMPONENT_TEXT_STYLE_OVERRIDES":
      return {
        ...state,
        customComponent: { ...state.customComponent, textStyleOverrides: {} },
      }

    case "SET_CUSTOM_COMPONENT_ELEVATION_TOKENS":
      return {
        ...state,
        customComponent: { ...state.customComponent, elevationTokens: action.tokens },
      }

    case "SET_CUSTOM_COMPONENT_ELEVATION_OVERRIDE": {
      const next = { ...state.customComponent.elevationOverrides }
      if (action.presetKey === null) {
        delete next[action.key]
      } else {
        next[action.key] = action.presetKey
      }
      return {
        ...state,
        customComponent: { ...state.customComponent, elevationOverrides: next },
      }
    }

    case "CLEAR_CUSTOM_COMPONENT_ELEVATION_OVERRIDES":
      return {
        ...state,
        customComponent: { ...state.customComponent, elevationOverrides: {} },
      }

    case "SET_CUSTOM_COMPONENT_ELEVATION_PROPERTY_OVERRIDE": {
      const next = { ...state.customComponent.elevationPropertyOverrides }
      if (action.variableId === null) {
        delete next[action.key]
      } else {
        next[action.key] = action.variableId
      }
      return {
        ...state,
        customComponent: { ...state.customComponent, elevationPropertyOverrides: next },
      }
    }

    case "CLEAR_CUSTOM_COMPONENT_ELEVATION_PROPERTY_OVERRIDES":
      return {
        ...state,
        customComponent: { ...state.customComponent, elevationPropertyOverrides: {} },
      }

    case "RESET":
      return { ...INITIAL_WIZARD_STATE }

    default:
      return state
  }
}

export function useWizardReducer() {
  return useReducer(wizardReducer, INITIAL_WIZARD_STATE)
}
