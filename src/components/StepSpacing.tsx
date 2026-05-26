/**
 * @file Wizard step for spacing scale configuration
 * @module components/step-spacing
 * @category wizard
 */
import type { WizardState, WizardAction } from '../types/wizard'
import { SelectCard } from './ui/SelectCard'
import { SliderField } from './ui/SliderField'
import { SectionHeader } from './ui/SectionHeader'

interface StepSpacingProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

const SCALE_MULTIPLIERS = [1, 2, 3, 4, 5, 6, 8, 10, 12]

export function StepSpacing({ state, dispatch }: StepSpacingProps) {
  const { baseUnit, radiusNone, radiusSm, radiusMd, radiusLg, radiusXl, radiusPill } = state.spacing

  return (
    <div className="flex flex-col gap-4 pb-4 max-w-3xl mx-auto">
      <div>
        <h2 className="text-bone text-sm font-medium mb-0.5">Spacing</h2>
        <p className="text-ash/50 text-[11px]">Define spacing rhythm and border radius tokens.</p>
      </div>

      {/* 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Left: Base Unit + Scale */}
        <div className="flex flex-col gap-4">
          <div>
            <SectionHeader>Base Unit</SectionHeader>
            <div className="grid grid-cols-2 gap-2">
              <SelectCard
                label="4px"
                description="Dense UI — compact"
                isSelected={baseUnit === 4}
                onClick={() => dispatch({ type: "SET_BASE_UNIT", value: 4 })}
              />
              <SelectCard
                label="8px"
                description="Standard — balanced"
                isSelected={baseUnit === 8}
                onClick={() => dispatch({ type: "SET_BASE_UNIT", value: 8 })}
              />
            </div>
          </div>

          <div>
            <SectionHeader>Spacing Scale</SectionHeader>
            <div className="flex items-end gap-1.5">
              {SCALE_MULTIPLIERS.map(m => {
                const value = baseUnit * m
                const barHeight = Math.min(value, 64)
                return (
                  <div key={m} className="flex flex-col items-center gap-0.5">
                    <div
                      className="bg-ash/20 rounded-sm w-5"
                      style={{ height: barHeight }}
                    />
                    <span className="text-[9px] text-ash/40 font-mono">{value}</span>
                    <span className="text-[8px] text-ash/20">{m}x</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right: Border Radius + Preview */}
        <div className="flex flex-col gap-4">
          <div>
            <SectionHeader>Border Radius</SectionHeader>
            <div className="flex flex-col gap-2">
              {/* radius-none inline */}
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-ash/50">radius-none</span>
                <span className="text-[11px] text-bone font-mono">{radiusNone}</span>
              </div>

              <SliderField
                label="SM" value={radiusSm}
                min={0} max={16} step={1} unit="px"
                onChange={(v) => dispatch({ type: "SET_RADIUS", key: "radiusSm", value: v })}
              />
              <SliderField
                label="MD" value={radiusMd}
                min={0} max={24} step={1} unit="px"
                onChange={(v) => dispatch({ type: "SET_RADIUS", key: "radiusMd", value: v })}
              />
              <SliderField
                label="LG" value={radiusLg}
                min={0} max={32} step={1} unit="px"
                onChange={(v) => dispatch({ type: "SET_RADIUS", key: "radiusLg", value: v })}
              />
              <SliderField
                label="XL" value={radiusXl}
                min={0} max={48} step={1} unit="px"
                onChange={(v) => dispatch({ type: "SET_RADIUS", key: "radiusXl", value: v })}
              />

              {/* radius-pill inline */}
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-ash/50">radius-pill</span>
                <span className="text-[11px] text-bone font-mono">{radiusPill}</span>
              </div>
            </div>
          </div>

          {/* Radius Preview — inline */}
          <div>
            <SectionHeader>Radius Preview</SectionHeader>
            <div className="flex items-center gap-2">
              {[radiusNone, radiusSm, radiusMd, radiusLg, radiusXl, radiusPill].map((r, i) => (
                <div key={i} className="flex flex-col items-center gap-0.5">
                  <div
                    className="w-8 h-8 border border-ash/30 bg-ash/5"
                    style={{ borderRadius: Math.min(r, 16) }}
                  />
                  <span className="text-[9px] text-ash/40 font-mono">{r}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
