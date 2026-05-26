/**
 * @file Wizard step for component selection and configuration
 * @module components/step-components
 * @category wizard
 */
import type { WizardState, WizardAction } from '../types/wizard'
import { COMPONENT_SPECS, COMPONENT_TIERS } from '../data/component-specs'
import { CATEGORY_LABELS } from '../types/components'

interface StepComponentsProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

export function StepComponents({ state, dispatch }: StepComponentsProps) {
  const selected = state.selectedComponents
  const totalOps = COMPONENT_SPECS
    .filter(s => selected.includes(s.key))
    .reduce((sum, s) => sum + s.estimatedOps, 0)

  const dependencyWarnings = COMPONENT_SPECS
    .filter(spec => selected.includes(spec.key) && spec.dependencies.length > 0)
    .map(spec => {
      const missing = spec.dependencies.filter(dependency => !selected.includes(dependency))
      return { spec, missing }
    })
    .filter(item => item.missing.length > 0)

  return (
    <div className="flex flex-col gap-4 pb-4 max-w-3xl mx-auto">
      <div>
        <h2 className="text-bone text-sm font-medium mb-0.5">Components</h2>
        <p className="text-ash/50 text-[11px]">
          Registered anatomy index entries are shown by tier. Current wizard scope starts with Tier-0 components.
        </p>
      </div>

      {COMPONENT_SPECS.length === 0 && (
        <div className="rounded-default border border-ash/10 bg-ash/[0.03] px-3 py-6">
          <p className="text-center text-[11px] text-ash/45 font-mono">
            0 components available
          </p>
        </div>
      )}

      {COMPONENT_TIERS.map((tier) => {
        const tierSpecs = COMPONENT_SPECS.filter((spec) => tier.componentKeys.includes(spec.key))
        if (tierSpecs.length === 0) return null

        return (
          <section key={tier.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-bone text-xs font-medium uppercase tracking-wider">{tier.label}</h3>
              <span className="text-[10px] text-ash/40 font-mono">{tierSpecs.length} components</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tierSpecs.map((spec) => {
                const active = selected.includes(spec.key)
                return (
                  <button
                    key={spec.key}
                    onClick={() => dispatch({ type: 'TOGGLE_COMPONENT', key: spec.key })}
                    className={`text-left rounded-default border px-3 py-3 transition-colors ${
                      active
                        ? 'border-bone/40 bg-bone/[0.06]'
                        : 'border-ash/10 bg-ash/[0.02] hover:border-ash/20 hover:bg-ash/[0.04]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[12px] text-bone font-medium">{spec.label}</div>
                        <div className="text-[11px] text-ash/50 mt-1">{CATEGORY_LABELS[spec.category]}</div>
                      </div>
                      <span className={`text-[10px] font-mono uppercase tracking-wider ${active ? 'text-bone' : 'text-ash/40'}`}>
                        {active ? 'Selected' : 'Off'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}

      {dependencyWarnings.length > 0 && (
        <div className="rounded-default border border-warning/20 bg-warning/5 px-3 py-2.5">
          <p className="text-[11px] text-warning">
            Some selected components still show unresolved dependencies. They should be auto-included; if this persists, the spec map is incomplete.
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-ash/10">
        <div className="flex gap-2">
          <button
            onClick={() => dispatch({ type: "SELECT_ALL_COMPONENTS" })}
            disabled={COMPONENT_SPECS.length === 0}
            className="px-3 py-1.5 rounded-sm text-xs font-medium uppercase tracking-wider
              border border-ash/20 text-ash/60 hover:text-bone hover:border-ash/40 transition-all duration-150"
          >
            Select All
          </button>
          <button
            onClick={() => dispatch({ type: "DESELECT_ALL_COMPONENTS" })}
            disabled={COMPONENT_SPECS.length === 0}
            className="px-3 py-1.5 rounded-sm text-xs font-medium uppercase tracking-wider
              border border-ash/20 text-ash/60 hover:text-bone hover:border-ash/40 transition-all duration-150"
          >
            Deselect All
          </button>
        </div>
        <span className="text-xs text-ash/40 font-mono">
          {selected.length} component{selected.length !== 1 ? 's' : ''} selected ({totalOps} operations)
        </span>
      </div>
    </div>
  )
}
