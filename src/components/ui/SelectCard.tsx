/**
 * @file Selectable card component for single-choice wizard options
 * @module components/ui/SelectCard
 * @category component
 */

interface SelectCardProps {
  label: string
  description?: string
  isSelected: boolean
  onClick: () => void
  disabled?: boolean
  badge?: string
}

export function SelectCard({ label, description, isSelected, onClick, disabled = false, badge }: SelectCardProps) {
  const stateClass = disabled
    ? 'border border-ash/10 text-ash/40 cursor-not-allowed opacity-50'
    : isSelected
      ? 'bg-ash text-obsidian'
      : 'border border-ash/20 text-bone hover:border-ash/40'
  const descColor = disabled
    ? 'text-ash/30'
    : isSelected
      ? 'text-obsidian/60'
      : 'text-ash/40'

  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-disabled={disabled}
      className={`
        w-full text-left px-3 py-4 rounded-default text-sm
        transition-all duration-150
        ${stateClass}
      `}
    >
      <span className="font-medium flex items-center gap-1.5">
        <span>{label}</span>
        {badge && (
          <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded-default border border-ash/30 text-ash/60">
            {badge}
          </span>
        )}
      </span>
      {description && (
        <span className={`text-xs block mt-0.5 ${descColor}`}>
          {description}
        </span>
      )}
    </button>
  )
}
