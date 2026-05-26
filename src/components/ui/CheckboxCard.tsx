/**
 * @file Checkbox card component for multi-select wizard options
 * @module components/ui/CheckboxCard
 * @category component
 */

interface CheckboxCardProps {
  label: string
  description: string
  isChecked: boolean
  meta?: string
  disabled?: boolean
  onClick: () => void
}

export function CheckboxCard({ label, description, isChecked, meta, disabled = false, onClick }: CheckboxCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full text-left px-3 py-2.5 rounded-default text-sm
        transition-all duration-150 flex items-start gap-3
        disabled:cursor-not-allowed disabled:opacity-45
        ${isChecked
          ? 'border border-ash/40 bg-ash/5'
          : 'border border-ash/10 hover:border-ash/30 disabled:hover:border-ash/10'
        }
      `}
    >
      <span
        className={`
          mt-0.5 w-4 h-4 rounded-sm border shrink-0 flex items-center justify-center
          ${isChecked ? 'bg-ash border-ash' : 'border-ash/30'}
        `}
      >
        {isChecked && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 5l2.5 2.5L8 3" stroke="#222121" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="text-bone font-medium">{label}</span>
        <span className="text-xs text-ash/40">{description}</span>
        {meta && <span className="text-xs text-ash/30 mt-0.5">{meta}</span>}
      </div>
    </button>
  )
}
