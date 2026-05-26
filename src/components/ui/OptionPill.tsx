/**
 * @file Pill-shaped option selector component
 * @module components/ui/OptionPill
 * @category component
 */

interface OptionPillProps {
  label: string
  isSelected: boolean
  onClick: () => void
  disabled?: boolean
}

export function OptionPill({ label, isSelected, onClick }: OptionPillProps) {
  return (
    <button
      onClick={onClick}
      className={`
        px-3 py-1.5 rounded-sm text-xs font-medium uppercase tracking-wider
        transition-all duration-150
        ${isSelected
          ? 'bg-ash/20 border border-ash/40 text-bone'
          : 'border border-ash/10 text-ash/40 hover:border-ash/30'
        }
      `}
    >
      {label}
    </button>
  )
}
