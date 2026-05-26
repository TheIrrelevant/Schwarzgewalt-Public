/**
 * @file Main wizard shell layout with step navigation
 * @module components/wizard-shell
 * @category wizard
 */
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import type { WizardState } from '../types/wizard'
import { MainStep } from '../types/wizard'
import type { MainStep as MainStepType } from '../types/wizard'
import { StepIndicator } from './StepIndicator'
import { isMainStepReady } from '../core/validation/validation'

interface WizardShellProps {
  state: WizardState
  onStepClick: (step: MainStepType) => void
  onNext: () => void
  onBack: () => void
  children: ReactNode
}

export function WizardShell({
  state,
  onStepClick,
  onNext,
  onBack,
  children,
}: WizardShellProps) {
  const isFirst = state.currentMainStep === MainStep.FigmaConnection
  const isLast = state.currentMainStep === MainStep.ProductDesign
  const canProceed = isMainStepReady(state, state.currentMainStep)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && canProceed && !isLast) {
        onNext()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [canProceed, isLast, onNext])

  return (
    <div className="h-screen flex flex-col bg-obsidian text-bone">
      <header className="border-l-4 border-ash pl-3 mx-8 mt-6 mb-8 shrink-0">
        <h1 className="font-avenir text-ash font-black text-base uppercase tracking-[4px]">
          Schwarzgewalt
          <span className="text-[0.5rem] opacity-50 font-light ml-2">
            | Design System Generator v1.0
          </span>
        </h1>
      </header>

      <div className="mx-8 shrink-0">
        <StepIndicator state={state} onStepClick={onStepClick} />
      </div>

      <main className="mx-8 mb-8 flex-1 min-h-0 overflow-y-auto" key={state.currentMainStep}>
        <div className="step-enter h-full">
          {children}
        </div>
      </main>

      <footer className="mx-8 pb-8 flex items-center justify-between shrink-0">
        {!isFirst ? (
          <button
            onClick={onBack}
            className="
              px-6 py-3 rounded-default text-sm font-medium uppercase tracking-wider
              border border-ash/20 text-ash/60 hover:text-bone hover:border-ash/40
              transition-all duration-200
            "
          >
            Back
          </button>
        ) : (
          <div />
        )}

        {!isLast ? (
          <button
            onClick={onNext}
            disabled={!canProceed}
            className={`
              px-8 py-3 rounded-default text-sm font-bold uppercase tracking-wider
              transition-all duration-200
              ${canProceed
                ? 'bg-ash text-obsidian hover:opacity-90'
                : 'bg-ash/20 text-ash/30 cursor-not-allowed'
              }
            `}
          >
            Next
          </button>
        ) : (
          <div />
        )}
      </footer>
    </div>
  )
}
