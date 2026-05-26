/**
 * @file Product Design step orchestrator with 3 sub-phases
 * @module components/step-product-design
 * @category wizard
 */

import { useCallback } from 'react'
import type { WizardState, WizardAction } from '../types/wizard'
import type { ProductDesignPhase } from '../types/product-design'
import { PRODUCT_DESIGN_PHASE_LABELS } from '../types/product-design'
import { SubPhaseNavigator } from './SubPhaseNavigator'
import { isPDPhaseReady, canNavigateToPDPhase } from '../core/validation/validation'
import { StepProductInfo } from './StepProductInfo'
import { StepProductDetails } from './StepProductDetails'
import { StepProductBuilder } from './StepProductBuilder'
import { StepProductContent } from './StepProductContent'
import { DetailsPanel } from './CustomComponent/DetailsPanel'
import { BuilderPanel } from './CustomComponent/BuilderPanel'
import { ContentPanel } from './CustomComponent/ContentPanel'

const PD_PHASES: readonly ProductDesignPhase[] = [0, 1, 2, 3]
const LAST_PD_PHASE: ProductDesignPhase = 3

interface StepProductDesignProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

export function StepProductDesign({ state, dispatch }: StepProductDesignProps) {
  const pd = state.productDesign

  const handlePhaseClick = useCallback((phase: ProductDesignPhase) => {
    if (canNavigateToPDPhase(state, phase)) {
      dispatch({ type: 'SET_PRODUCT_DESIGN_PHASE', phase })
    }
  }, [state, dispatch])

  const handleConfirmPhase = useCallback(() => {
    const current = pd.currentPhase
    if (isPDPhaseReady(state, current)) {
      dispatch({ type: 'CONFIRM_PRODUCT_DESIGN_PHASE', phase: current })
      const next = Math.min(current + 1, LAST_PD_PHASE) as ProductDesignPhase
      dispatch({ type: 'SET_PRODUCT_DESIGN_PHASE', phase: next })
    }
  }, [state, pd.currentPhase, dispatch])

  const canConfirm = isPDPhaseReady(state, pd.currentPhase)
  const isLastPhase = pd.currentPhase === LAST_PD_PHASE

  return (
    <div className="h-full flex flex-col items-center">
      <SubPhaseNavigator
        phases={PD_PHASES}
        labels={PRODUCT_DESIGN_PHASE_LABELS}
        currentPhase={pd.currentPhase}
        completedPhases={pd.completedPhases}
        isPhaseAccessible={(phase) => canNavigateToPDPhase(state, phase)}
        onPhaseClick={handlePhaseClick}
      />

      {pd.currentPhase === 0 && (
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-6 w-full max-w-2xl">
          <StepProductInfo state={state} dispatch={dispatch} />
        </div>
      )}

      {pd.currentPhase === 1 && (
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-6 w-full max-w-4xl">
          {state.productType === 'custom-component'
            ? <DetailsPanel state={state} dispatch={dispatch} />
            : <StepProductDetails state={state} dispatch={dispatch} />}
        </div>
      )}

      {pd.currentPhase === 2 && (
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-6 w-full max-w-6xl">
          {state.productType === 'custom-component'
            ? <BuilderPanel state={state} dispatch={dispatch} />
            : <StepProductBuilder state={state} dispatch={dispatch} />}
        </div>
      )}

      {pd.currentPhase === 3 && (
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-6 w-full max-w-4xl px-1 pb-16">
          {state.productType === 'custom-component'
            ? <ContentPanel state={state} dispatch={dispatch} />
            : <StepProductContent state={state} dispatch={dispatch} />}
        </div>
      )}

      {!isLastPhase && (
        <div className="pt-4 flex justify-center w-full max-w-2xl">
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
    </div>
  )
}
