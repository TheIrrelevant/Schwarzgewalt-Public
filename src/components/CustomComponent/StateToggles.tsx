/**
 * @file State toggles — list auto-detected state pseudo-classes; user can include/exclude each
 * @module components/custom-component/state-toggles
 * @category component
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — P3 detects states from parsed CSS, lets user toggle per state (default on)
 */

interface StateTogglesProps {
  detectedStates: readonly string[]
  overrides: Readonly<Record<string, boolean>>
  onToggle: (stateName: string, enabled: boolean) => void
}

function isStateEnabled(state: string, overrides: Readonly<Record<string, boolean>>): boolean {
  return overrides[state] ?? true
}

export function StateToggles({ detectedStates, overrides, onToggle }: StateTogglesProps) {
  if (detectedStates.length === 0) {
    return (
      <div className="text-ash/40 text-xs">No state selectors detected.</div>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {detectedStates.map((s) => {
        const enabled = isStateEnabled(s, overrides)
        return (
          <button
            key={s}
            type="button"
            onClick={() => onToggle(s, !enabled)}
            className={`
              px-3 py-1 rounded-default text-xs font-mono uppercase tracking-wider
              border transition-colors
              ${enabled
                ? 'bg-ash text-obsidian border-ash'
                : 'bg-transparent text-ash/60 border-ash/30 hover:border-ash/60'}
            `}
          >
            :{s}
          </button>
        )
      })}
    </div>
  )
}
