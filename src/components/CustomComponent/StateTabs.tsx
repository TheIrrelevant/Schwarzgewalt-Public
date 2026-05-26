/**
 * @file Single-select tab bar for the component's distinct visual states (Base + state branches)
 * @module components/custom-component/state-tabs
 * @category component
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — replaces multi-select StateToggles; one active state at a time
 */

interface StateTabsProps {
  /** Distinct state-branch friendlyLabels collected from all extracted FigmaObjects. */
  labels: readonly string[]
  active: string | null
  onChange: (label: string | null) => void
}

export function StateTabs({ labels, active, onChange }: StateTabsProps) {
  if (labels.length === 0) {
    return <div className="text-ash/40 text-xs">No state branches detected.</div>
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      <Tab label="Base" isActive={active === null} onClick={() => onChange(null)} />
      {labels.map((label) => (
        <Tab
          key={label}
          label={label}
          isActive={active === label}
          onClick={() => onChange(label)}
        />
      ))}
    </div>
  )
}

interface TabProps {
  label: string
  isActive: boolean
  onClick: () => void
}

function Tab({ label, isActive, onClick }: TabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        px-2.5 py-1 rounded-default text-[10px] font-mono uppercase tracking-wider
        border transition-colors
        ${isActive
          ? 'bg-ash text-obsidian border-ash'
          : 'bg-transparent text-ash/60 border-ash/30 hover:border-ash/60'}
      `}
    >
      {label}
    </button>
  )
}
