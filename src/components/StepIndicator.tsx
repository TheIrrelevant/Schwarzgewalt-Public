/**
 * @file Main step indicator showing 3 top-level wizard steps
 * @module components/step-indicator
 * @category wizard
 */
import { MainStep, MAIN_STEP_LABELS } from '../types/wizard'
import type { WizardState } from '../types/wizard'
import { isMainStepComplete, canNavigateToMainStep } from '../core/validation/validation'

interface StepIndicatorProps {
  state: WizardState
  onStepClick: (step: MainStep) => void
}

const STEPS: MainStep[] = [
  MainStep.FigmaConnection,
  MainStep.DesignSystem,
  MainStep.ProductDesign,
]

export function StepIndicator({ state, onStepClick }: StepIndicatorProps) {
  return (
    <nav className="flex items-center gap-1 mb-10">
      {STEPS.map((step, idx) => {
        const isCurrent = state.currentMainStep === step
        const isCompleted = isMainStepComplete(state, step)
        const isAccessible = canNavigateToMainStep(state, step)

        return (
          <div key={step} className="flex items-center">
            <button
              onClick={() => isAccessible && onStepClick(step)}
              disabled={!isAccessible}
              className={`
                flex items-center gap-2 px-3 py-2 rounded-default text-sm font-medium
                uppercase tracking-wider transition-all duration-200
                ${isCurrent
                  ? 'bg-ash text-obsidian'
                  : isAccessible
                    ? 'bg-obsidian text-bone border border-ash/30 hover:border-ash/60'
                    : 'bg-obsidian text-ash/20 opacity-30 cursor-not-allowed'
                }
              `}
            >
              <span className={`
                w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold
                ${isCurrent
                  ? 'bg-obsidian text-bone'
                  : isAccessible
                    ? 'bg-ash/20 text-ash'
                    : 'bg-ash/5 text-ash/30'
                }
              `}>
                {isCompleted && !isCurrent ? (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : idx + 1}
              </span>

              <span className={`${isCurrent ? '' : 'hidden md:inline'}`}>
                {MAIN_STEP_LABELS[step]}
              </span>
            </button>

            {idx < STEPS.length - 1 && (
              <div className={`
                w-4 h-px mx-0.5
                ${isCompleted ? 'bg-ash/40' : 'bg-ash/10'}
              `} />
            )}
          </div>
        )
      })}
    </nav>
  )
}
