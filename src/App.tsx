/**
 * @file Root application component with wizard routing
 * @module app
 * @category app
 */
import { useCallback } from 'react'
import { WizardShell } from './components/WizardShell'
import { useWizardReducer } from './components/useWizardReducer'
import { MainStep } from './types/wizard'
import type { MainStep as MainStepType } from './types/wizard'
import { canNavigateToMainStep } from './core/validation/validation'
import { ErrorBoundary } from './components/ErrorBoundary'
import { StepMcp } from './components/StepMcp'
import { StepDesignSystem } from './components/StepDesignSystem'
import { StepProductDesign } from './components/StepProductDesign'

export default function App() {
  const [state, dispatch] = useWizardReducer()

  const handleStepClick = (step: MainStepType) => {
    if (canNavigateToMainStep(state, step)) {
      dispatch({ type: "SET_MAIN_STEP", step })
    }
  }

  const handleNext = useCallback(() => {
    dispatch({ type: "NEXT_MAIN_STEP" })
  }, [dispatch])

  const renderStep = () => {
    switch (state.currentMainStep) {
      case MainStep.FigmaConnection:
        return <StepMcp state={state} dispatch={dispatch} />
      case MainStep.DesignSystem:
        return <StepDesignSystem state={state} dispatch={dispatch} />
      case MainStep.ProductDesign:
        return <StepProductDesign state={state} dispatch={dispatch} />
      default:
        return <StepMcp state={state} dispatch={dispatch} />
    }
  }

  return (
    <WizardShell
      state={state}
      onStepClick={handleStepClick}
      onNext={handleNext}
      onBack={() => dispatch({ type: "PREV_MAIN_STEP" })}
    >
      <ErrorBoundary>{renderStep()}</ErrorBoundary>
    </WizardShell>
  )
}
