/**
 * @file Generic sub-phase navigation bar used by Design System and Product Design steps
 * @module components/sub-phase-navigator
 * @category wizard
 */

interface SubPhaseNavigatorProps<P extends number> {
  readonly phases: readonly P[]
  readonly labels: Record<P, string>
  readonly currentPhase: P
  readonly completedPhases: ReadonlySet<P>
  readonly isPhaseAccessible: (phase: P) => boolean
  readonly onPhaseClick: (phase: P) => void
}

export function SubPhaseNavigator<P extends number>({
  phases,
  labels,
  currentPhase,
  completedPhases,
  isPhaseAccessible,
  onPhaseClick,
}: SubPhaseNavigatorProps<P>) {
  return (
    <nav className="flex items-center gap-1 mb-8">
      {phases.map((phase, idx) => {
        const isCurrent = currentPhase === phase
        const isCompleted = completedPhases.has(phase)
        const isAccessible = isPhaseAccessible(phase)

        return (
          <div key={phase} className="flex items-center">
            <button
              onClick={() => isAccessible && onPhaseClick(phase)}
              disabled={!isAccessible}
              className={`
                flex items-center gap-1.5 px-2.5 py-1.5 rounded-default text-xs font-medium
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
                w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold
                ${isCurrent
                  ? 'bg-obsidian text-bone'
                  : isAccessible
                    ? 'bg-ash/20 text-ash'
                    : 'bg-ash/5 text-ash/30'
                }
              `}>
                {isCompleted && !isCurrent ? (
                  <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : idx + 1}
              </span>
              <span className={isCurrent ? '' : 'hidden lg:inline'}>
                {labels[phase]}
              </span>
            </button>

            {idx < phases.length - 1 && (
              <div className={`w-3 h-px mx-0.5 ${isCompleted ? 'bg-ash/40' : 'bg-ash/10'}`} />
            )}
          </div>
        )
      })}
    </nav>
  )
}
