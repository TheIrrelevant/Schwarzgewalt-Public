/**
 * @file Toggle switch — on/off binary state for visibility-style slots
 * @module components/content/inputs/toggle-switch
 * @category component
 */

interface ToggleSwitchProps {
  readonly label: string
  readonly value: boolean
  readonly onChange: (value: boolean) => void
}

export function ToggleSwitch({ label, value, onChange }: ToggleSwitchProps) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer">
      <span className="text-xs uppercase tracking-wide text-ash/60">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`
          relative inline-flex shrink-0 w-10 h-5 rounded-full transition-colors duration-150
          ${value ? 'bg-ash' : 'bg-ash/15 border border-ash/20'}
        `}
      >
        <span
          aria-hidden="true"
          className={`
            absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full transition-all duration-150
            ${value ? 'left-[22px] bg-obsidian' : 'left-[3px] bg-ash/70'}
          `}
        />
      </button>
    </label>
  )
}
