/**
 * @file Wizard state validation rules and error checking
 * @module core/validation/validation
 * @category core
 */

import type { WizardState, DesignSystemPhase } from '../../types/wizard'
import { MainStep } from '../../types/wizard'
import type { ProductDesignPhase } from '../../types/product-design'
import { parseHtml, parseCss } from '../../engine/CustomComponent'

export function isValidHex(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex)
}

export function isDSPhaseReady(state: WizardState, phase: DesignSystemPhase): boolean {
  switch (phase) {
    case 0:
      return true

    case 1:
      return Object.values(state.colors).every(isValidHex)

    case 2:
      return state.typography.headingFont.length > 0
        && state.typography.bodyFont.length > 0
        && state.typography.monoFont.length > 0
        && state.typography.scalePreset.length > 0
        && state.figmaAvailableFonts.length > 0

    case 3:
      return state.spacing.baseUnit > 0
        && state.spacing.radiusSm >= 0
        && state.spacing.radiusMd >= 0
        && state.spacing.radiusLg >= 0
        && state.spacing.radiusXl >= 0

    case 4:
      return state.selectedComponents.length > 0

    case 5:
      // Generation sub-steps are run manually inside the panel (token gen, inject,
      // schematics, components). Requiring `generatedTokenJson` blocked users who
      // ran Step 5 but not Step 1 in the current session. Treat reaching phase 5
      // as sufficient -- the user owns the order.
      return true

    case 6:
      return state.skipStyling || Object.keys(state.treatmentScopes).length > 0

    default:
      return false
  }
}

export function isDSPhaseComplete(state: WizardState, phase: DesignSystemPhase): boolean {
  return isDSPhaseReady(state, phase) && state.designSystem.completedPhases.has(phase)
}

export function canNavigateToDSPhase(state: WizardState, phase: DesignSystemPhase): boolean {
  if (phase === 0) return true
  for (let p = 0; p < phase; p++) {
    if (!isDSPhaseComplete(state, p as DesignSystemPhase)) return false
  }
  return true
}

function isAllDSPhasesComplete(state: WizardState): boolean {
  for (let p = 0; p <= 6; p++) {
    if (!isDSPhaseComplete(state, p as DesignSystemPhase)) return false
  }
  return true
}

export function isMainStepReady(state: WizardState, step: MainStep): boolean {
  switch (step) {
    case MainStep.FigmaConnection:
      return state.figmaConnected

    case MainStep.DesignSystem:
      return state.hasExistingDesignSystem || isAllDSPhasesComplete(state)

    case MainStep.ProductDesign:
      return true

    default:
      return false
  }
}

export function isMainStepComplete(state: WizardState, step: MainStep): boolean {
  if (!isMainStepReady(state, step)) return false
  return state.confirmedMainSteps.has(step)
}

export function canNavigateToMainStep(state: WizardState, targetStep: MainStep): boolean {
  if (targetStep === MainStep.FigmaConnection) return true

  for (let s = 0; s < targetStep; s++) {
    if (!isMainStepComplete(state, s as MainStep)) return false
  }

  return true
}

export function isPDPhaseReady(state: WizardState, phase: ProductDesignPhase): boolean {
  const isCustomComponent = state.productType === 'custom-component'

  switch (phase) {
    case 0:
      return state.productType !== null
        && (isCustomComponent || state.productCategory !== null)
        && state.productName.trim().length > 0

    case 1:
      if (isCustomComponent) {
        return parseHtml(state.customComponent.html).ok && parseCss(state.customComponent.css).ok
      }
      return state.pages.some((p) => p.sections.length > 0)

    case 2:
      return true

    case 3:
      return true

    default:
      return false
  }
}

export function isPDPhaseComplete(state: WizardState, phase: ProductDesignPhase): boolean {
  return isPDPhaseReady(state, phase) && state.productDesign.completedPhases.has(phase)
}

export function canNavigateToPDPhase(state: WizardState, phase: ProductDesignPhase): boolean {
  if (phase === 0) return true
  for (let p = 0; p < phase; p++) {
    if (!isPDPhaseComplete(state, p as ProductDesignPhase)) return false
  }
  return true
}
