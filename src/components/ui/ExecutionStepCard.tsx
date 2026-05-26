/**
 * @file Card displaying execution step progress and status
 * @module components/ui/ExecutionStepCard
 * @category component
 */

import type { ExecutionStep } from '../../types/execution'

export type StepStatus = 'idle' | 'running' | 'done'

interface ExecutionStepCardProps {
  step: ExecutionStep
  status: StepStatus
  canRun: boolean
  onGenerate: (stepId: string) => void
  accordion?: boolean
  expanded?: boolean
}

export function ExecutionStepCard({ step, status, canRun, onGenerate, accordion, expanded }: ExecutionStepCardProps) {
  const isDone = status === 'done'
  const isRunning = status === 'running'
  const isDisabled = isRunning || !canRun || (step.optional && !step.enabled)

  return (
    <div
      className={`flex items-center justify-between px-4 py-3 border rounded-default transition-all ${
        isDone
          ? 'border-ash/5 opacity-40'
          : isRunning
            ? 'border-ash/20 bg-ash/5'
            : 'border-ash/10'
      } ${accordion ? 'cursor-pointer' : ''}`}
      onClick={accordion ? () => onGenerate(step.id) : undefined}
    >
      {/* Left: step info */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-[10px] font-mono text-ash/30 shrink-0 w-4 text-right">
          {step.stepNumber}
        </span>
        <span className={`text-sm font-medium truncate ${isDone ? 'text-ash/40 line-through' : 'text-bone'}`}>
          {step.title}
        </span>
        {step.optional && (
          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-ash/5 text-ash/30 uppercase shrink-0">
            optional
          </span>
        )}
      </div>

      {/* Right: generate button or accordion chevron */}
      {accordion ? (
        <span className={`text-ash/40 text-xs transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}>
          ▾
        </span>
      ) : (
        <button
          onClick={() => onGenerate(step.id)}
          disabled={isDisabled}
          className={`px-4 py-1.5 rounded-default text-[10px] font-bold uppercase tracking-wider shrink-0 transition-all duration-150 ${
            isDone
              ? 'bg-ash text-obsidian hover:opacity-90 cursor-pointer'
              : isRunning
                ? 'bg-ash/20 text-ash/50 cursor-wait'
                : isDisabled
                  ? 'bg-ash/5 text-ash/20 cursor-not-allowed'
                  : 'bg-ash text-obsidian hover:opacity-90 cursor-pointer'
          }`}
        >
          {isDone ? 'Regenerate' : isRunning ? 'Running...' : 'Generate'}
        </button>
      )}
    </div>
  )
}
