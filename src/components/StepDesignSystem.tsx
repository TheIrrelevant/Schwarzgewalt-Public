/**
 * @file Design System step orchestrator with 7 sub-phases
 * @module components/step-design-system
 * @category wizard
 */

import { useCallback } from 'react'
import type { WizardState, WizardAction, DesignSystemPhase } from '../types/wizard'
import { MainStep, DESIGN_SYSTEM_PHASE_LABELS } from '../types/wizard'
import { SubPhaseNavigator } from './SubPhaseNavigator'
import { isDSPhaseReady, canNavigateToDSPhase } from '../core/validation/validation'
import { StepColor } from './StepColor'
import { StepTypography } from './StepTypography'
import { StepSpacing } from './StepSpacing'
import { StepComponents } from './StepComponents'
import { StepGenerate } from './StepGenerate'
import { StepStyle } from './StepStyle'

const DS_PHASES: readonly DesignSystemPhase[] = [0, 1, 2, 3, 4, 5, 6]

interface StepDesignSystemProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

export function StepDesignSystem({ state, dispatch }: StepDesignSystemProps) {
  const ds = state.designSystem

  const handlePhaseClick = useCallback((phase: DesignSystemPhase) => {
    if (canNavigateToDSPhase(state, phase)) {
      dispatch({ type: 'SET_DESIGN_SYSTEM_PHASE', phase })
    }
  }, [state, dispatch])

  const handleConfirmPhase = useCallback(() => {
    const current = ds.currentPhase
    if (isDSPhaseReady(state, current)) {
      dispatch({ type: 'CONFIRM_DESIGN_SYSTEM_PHASE', phase: current })
      const next = Math.min(current + 1, 6) as DesignSystemPhase
      dispatch({ type: 'SET_DESIGN_SYSTEM_PHASE', phase: next })
    }
  }, [state, ds.currentPhase, dispatch])

  const handleSkipToProductDesign = useCallback(() => {
    dispatch({ type: 'SET_HAS_EXISTING_DESIGN_SYSTEM', value: true })
    dispatch({ type: 'CONFIRM_MAIN_STEP', step: MainStep.DesignSystem })
    dispatch({ type: 'SET_MAIN_STEP', step: MainStep.ProductDesign })
  }, [dispatch])

  const canConfirm = isDSPhaseReady(state, ds.currentPhase)
  const isLastPhase = ds.currentPhase === 6

  return (
    <div className="h-full flex flex-col">
      <SubPhaseNavigator
        phases={DS_PHASES}
        labels={DESIGN_SYSTEM_PHASE_LABELS}
        currentPhase={ds.currentPhase}
        completedPhases={ds.completedPhases}
        isPhaseAccessible={(phase) => canNavigateToDSPhase(state, phase)}
        onPhaseClick={handlePhaseClick}
      />

      {ds.currentPhase === 0 && (
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center gap-6 py-8">
          <div className="text-center max-w-md">
            <h2 className="text-bone text-lg font-medium mb-2">Design System</h2>
            <p className="text-ash/50 text-sm leading-relaxed">
              Configure colors, typography, spacing, and components to generate a full token-bound design system in Figma.
            </p>
          </div>

          <button
            onClick={handleConfirmPhase}
            className="px-8 py-3 rounded-default text-sm font-bold uppercase tracking-wider bg-ash text-obsidian hover:opacity-90 transition-all duration-200"
          >
            Start
          </button>

          <button
            onClick={handleSkipToProductDesign}
            className="text-ash/40 text-xs hover:text-ash/60 transition-colors underline underline-offset-2"
          >
            I already have a Design System
          </button>
        </div>
      )}

      {ds.currentPhase === 1 && (
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-6">
          <StepColor state={state} dispatch={dispatch} />
        </div>
      )}

      {ds.currentPhase === 2 && (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <StepTypography state={state} dispatch={dispatch} />
        </div>
      )}

      {ds.currentPhase === 3 && (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <StepSpacing state={state} dispatch={dispatch} />
        </div>
      )}

      {ds.currentPhase === 4 && (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <StepComponents state={state} dispatch={dispatch} />
        </div>
      )}

      {ds.currentPhase === 5 && (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <StepGenerate state={state} dispatch={dispatch} />
        </div>
      )}

      {ds.currentPhase === 6 && (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <StepStyle state={state} dispatch={dispatch} />
        </div>
      )}

      {!isLastPhase && ds.currentPhase !== 0 && (
        <div className="pt-4 flex justify-end">
          <button
            onClick={handleConfirmPhase}
            disabled={!canConfirm}
            className={`
              px-6 py-2.5 rounded-default text-sm font-bold uppercase tracking-wider
              transition-all duration-200
              ${canConfirm
                ? 'bg-ash text-obsidian hover:opacity-90'
                : 'bg-ash/20 text-ash/30 cursor-not-allowed'
              }
            `}
          >
            Continue
          </button>
        </div>
      )}

      {isLastPhase && !ds.completedPhases.has(6) && canConfirm && (
        <div className="pt-4 flex justify-end">
          <button
            onClick={handleConfirmPhase}
            className="px-6 py-2.5 rounded-default text-sm font-bold uppercase tracking-wider transition-all duration-200 bg-ash text-obsidian hover:opacity-90"
          >
            Complete Design System
          </button>
        </div>
      )}

      {isLastPhase && ds.completedPhases.has(6) && (
        <div className="pt-4">
          <p className="text-sm text-ash/60">Design system configuration complete.</p>
        </div>
      )}
    </div>
  )
}
