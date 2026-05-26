/**
 * @file Wizard step for color palette configuration
 * @module components/step-color
 * @category wizard
 */
import { useCallback, useState } from 'react'
import type { WizardState, WizardAction, ColorSelection, ComplementaryColors, ColorTone } from '../types/wizard'
import { COLOR_TONE_LABELS } from '../types/wizard'
import { COLOR_PRESETS } from '../data/color-presets'
import { generateShades, generateHarmonyColors, hexToHsl, hslToHex } from '../core/theming/color-utils'
import { OptionPill } from './ui/OptionPill'
import { ColorInput } from './ui/ColorInput'
import { ColorSwatch } from './ui/ColorSwatch'
import { ColorWheel } from './ui/ColorWheel'

interface StepColorProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

type CoreKey = 'primary' | 'secondary' | 'accent'

const BASE_KEYS: (keyof ColorSelection)[] = ['background', 'foreground', 'surface', 'border']
const SEMANTIC_KEYS: (keyof ColorSelection)[] = ['error', 'warning', 'success', 'info']
const COMP_LABELS: Record<string, string> = {
  background: 'BG', foreground: 'FG', surface: 'Surface', border: 'Border',
  error: 'Error', warning: 'Warn', success: 'OK', info: 'Info',
}

const TONES = Object.keys(COLOR_TONE_LABELS) as ColorTone[]

const LockIcon = ({ locked }: { locked: boolean }) => (
  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    {locked ? (
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    )}
  </svg>
)

const ACTIVE_LABELS: Record<CoreKey, string> = { primary: 'P', secondary: 'S', accent: 'A' }

export function StepColor({ state, dispatch }: StepColorProps) {
  const [activeColor, setActiveColor] = useState<CoreKey>('primary')
  const harmony = generateHarmonyColors(state.colors.primary, state.colorHarmony)
  const secondaryEnabled = state.primaryTouched


  const handleHueChange = useCallback((hue: number) => {
    const { s, l } = hexToHsl(state.colors[activeColor])
    const effectiveS = s < 10 ? 70 : s
    const effectiveL = l < 10 ? 50 : l > 95 ? 50 : l
    const hex = hslToHex(hue, effectiveS, effectiveL)
    dispatch({ type: "SET_COLOR", key: activeColor, value: hex })
    if (activeColor === 'accent') {
      dispatch({ type: "SET_ACCENT_LOCKED", locked: false })
    }
  }, [activeColor, state.colors, dispatch])

  const selectColor = useCallback((key: CoreKey) => {
    if (key === 'secondary' && !secondaryEnabled) return
    if (key === 'accent' && state.accentLocked) {
      dispatch({ type: "SET_ACCENT_LOCKED", locked: false })
    }
    setActiveColor(key)
  }, [secondaryEnabled, state.accentLocked, dispatch])

  return (
    <div className="flex flex-col gap-3 pb-4 max-w-3xl mx-auto">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-bone text-sm font-medium mb-0.5">Color</h2>
          <p className="text-ash/50 text-[11px]">Pick brand colors, harmonize, then choose a tone for the full palette.</p>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-1.5">
        {COLOR_PRESETS.map(preset => (
          <OptionPill key={preset.key} label={preset.label} isSelected={false}
            onClick={() => dispatch({ type: "APPLY_COLOR_PRESET", colors: preset.colors })}
          />
        ))}
      </div>

      {/* Main: Wheel + Core Colors */}
      <div className="flex gap-4 items-start">
        {/* Color Wheel — controls active color */}
        <ColorWheel
          baseHex={state.colors[activeColor]}
          harmony={harmony}
          size={150}
          onBaseHueChange={handleHueChange}
          activeLabel={ACTIVE_LABELS[activeColor]}
          allColors={{ primary: state.colors.primary, secondary: state.colors.secondary, accent: state.colors.accent }}
          activeColor={activeColor}
        />

        {/* Core Colors */}
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          {/* Primary */}
          <div
            onClick={() => selectColor('primary')}
            className={`flex items-center gap-2 p-1.5 rounded-md transition-all cursor-pointer ${activeColor === 'primary' ? 'bg-ash/10 ring-1 ring-ash/20' : 'hover:bg-ash/5'}`}
          >
            <div
              className="w-6 h-6 rounded-full border-2 shrink-0"
              style={{
                backgroundColor: state.colors.primary,
                borderColor: activeColor === 'primary' ? '#F9FEFF' : 'rgba(226,231,233,0.15)',
              }}
            />
            <span className="text-[9px] text-ash/50 w-14 shrink-0">Primary</span>
            <input
              type="text"
              value={state.colors.primary}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                const v = e.target.value.toUpperCase()
                if (/^#[0-9A-F]{0,6}$/.test(v)) dispatch({ type: "SET_COLOR", key: 'primary', value: v })
              }}
              onPaste={(e) => {
                const text = e.clipboardData.getData('text').trim()
                const hex = (text.startsWith('#') ? text : `#${text}`).toUpperCase()
                if (/^#[0-9A-F]{6}$/.test(hex)) { e.preventDefault(); dispatch({ type: "SET_COLOR", key: 'primary', value: hex }) }
              }}
              className="text-[11px] text-bone font-mono bg-transparent border-b border-ash/10 focus:border-ash/40 outline-none w-[72px] shrink-0 transition-colors"
              maxLength={7}
            />
            <div className="flex gap-1 ml-2">
              {generateShades(state.colors.primary).map(s => (
                <ColorSwatch key={s.shade} hex={s.hex} size={14} label="" />
              ))}
            </div>
          </div>

          {/* Secondary */}
          <div
            onClick={() => selectColor('secondary')}
            className={`flex items-center gap-2 p-1.5 rounded-md transition-all ${secondaryEnabled ? 'cursor-pointer' : 'opacity-25 cursor-not-allowed'} ${activeColor === 'secondary' ? 'bg-ash/10 ring-1 ring-ash/20' : 'hover:bg-ash/5'}`}
          >
            <div
              className="w-6 h-6 rounded-full border-2 shrink-0"
              style={{
                backgroundColor: state.colors.secondary,
                borderColor: activeColor === 'secondary' ? '#F9FEFF' : 'rgba(226,231,233,0.15)',
              }}
            />
            <span className="text-[9px] text-ash/50 w-14 shrink-0">Secondary</span>
            <input
              type="text"
              value={state.colors.secondary}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                const v = e.target.value.toUpperCase()
                if (/^#[0-9A-F]{0,6}$/.test(v) && secondaryEnabled) dispatch({ type: "SET_COLOR", key: 'secondary', value: v })
              }}
              onPaste={(e) => {
                const text = e.clipboardData.getData('text').trim()
                const hex = (text.startsWith('#') ? text : `#${text}`).toUpperCase()
                if (/^#[0-9A-F]{6}$/.test(hex) && secondaryEnabled) { e.preventDefault(); dispatch({ type: "SET_COLOR", key: 'secondary', value: hex }) }
              }}
              className={`text-[11px] font-mono bg-transparent border-b border-ash/10 focus:border-ash/40 outline-none w-[72px] shrink-0 transition-colors ${secondaryEnabled ? 'text-bone' : 'text-ash/40'}`}
              maxLength={7}
              disabled={!secondaryEnabled}
            />
            <div className="flex gap-1 ml-2">
              {generateShades(state.colors.secondary).map(s => (
                <ColorSwatch key={s.shade} hex={s.hex} size={14} label="" />
              ))}
            </div>
          </div>

          {/* Accent */}
          <div
            onClick={() => selectColor('accent')}
            className={`flex items-center gap-2 p-1.5 rounded-md transition-all cursor-pointer ${activeColor === 'accent' ? 'bg-ash/10 ring-1 ring-ash/20' : 'hover:bg-ash/5'}`}
          >
            <div className="relative">
              <div
                className="w-6 h-6 rounded-full border-2 shrink-0"
                style={{
                  backgroundColor: state.colors.accent,
                  borderColor: activeColor === 'accent' ? '#F9FEFF' : 'rgba(226,231,233,0.15)',
                  opacity: state.accentLocked ? 0.4 : 1,
                }}
              />
              {state.accentLocked && (
                <div className="absolute -top-0.5 -right-0.5 text-ash/50 pointer-events-none"><LockIcon locked={true} /></div>
              )}
            </div>
            <span className="text-[9px] text-ash/50 w-14 shrink-0">Accent{state.accentLocked ? ' (auto)' : ''}</span>
            <input
              type="text"
              value={state.colors.accent}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                const v = e.target.value.toUpperCase()
                if (/^#[0-9A-F]{0,6}$/.test(v)) {
                  dispatch({ type: "SET_COLOR", key: 'accent', value: v })
                }
              }}
              onPaste={(e) => {
                const text = e.clipboardData.getData('text').trim()
                const hex = (text.startsWith('#') ? text : `#${text}`).toUpperCase()
                if (/^#[0-9A-F]{6}$/.test(hex)) { e.preventDefault(); dispatch({ type: "SET_COLOR", key: 'accent', value: hex }) }
              }}
              className={`text-[11px] font-mono bg-transparent border-b border-ash/10 focus:border-ash/40 outline-none w-[72px] shrink-0 transition-colors ${state.accentLocked ? 'text-ash/40' : 'text-bone'}`}
              maxLength={7}
            />
            <div className="flex gap-1 ml-2">
              {generateShades(state.colors.accent).map(s => (
                <ColorSwatch key={s.shade} hex={s.hex} size={14} label="" />
              ))}
            </div>
          </div>

          {/* Lock toggle */}
          <button type="button"
            onClick={() => dispatch({ type: "SET_ACCENT_LOCKED", locked: !state.accentLocked })}
            className="flex items-center gap-1.5 text-[9px] text-ash/35 hover:text-ash/55 transition-colors cursor-pointer ml-1 mt-0.5"
          >
            <LockIcon locked={state.accentLocked} />
            <span>{state.accentLocked ? 'Unlock accent' : 'Lock accent'}</span>
          </button>
        </div>
      </div>

      {/* Harmonize */}
      <div>
        <button type="button"
          onClick={() => dispatch({ type: "SET_ACCENT_LOCKED", locked: true })}
          className={`px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
            state.accentLocked ? 'bg-bone text-obsidian' : 'bg-ash/8 text-ash/50 hover:bg-ash/15 hover:text-bone'
          }`}
        >Harmonize</button>
        {state.colorHarmony === 'custom' && !state.accentLocked && (
          <span className="ml-2 text-xs text-ash/35">Custom</span>
        )}
      </div>

      {/* Color Tone + Generated Palette */}
      <div>
        <span className="text-xs uppercase tracking-widest text-ash/50 mb-2 block font-medium">Color Tone & Generated Palette</span>
        <div className="flex flex-wrap gap-2 mb-3">
          {TONES.map(tone => (
            <button key={tone} type="button"
              onClick={() => dispatch({ type: "SET_COLOR_TONE", tone: state.colorTone === tone ? null : tone })}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                state.colorTone === tone ? 'bg-bone text-obsidian' : 'bg-ash/8 text-ash/50 hover:bg-ash/15 hover:text-bone'
              }`}
            >{COLOR_TONE_LABELS[tone]}</button>
          ))}
          {state.colorTone && Object.keys(state.complementaryOverrides).length > 0 && (
            <button type="button"
              onClick={() => dispatch({ type: "RESET_ALL_COMPLEMENTARY_OVERRIDES" })}
              className="px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer bg-ash/8 text-ash/50 hover:bg-error/20 hover:text-error"
            >Reset All</button>
          )}
        </div>

        {state.colorTone && (() => {
          const overrides = state.complementaryOverrides

          const renderColorRow = (keys: (keyof ColorSelection)[]) => (
            <div className="grid grid-cols-4 gap-2">
              {keys.map(key => {
                const k = key as keyof ComplementaryColors
                const isOverridden = k in overrides
                return (
                  <div key={key} className={`relative flex items-center gap-2 p-1.5 rounded-md transition-all ${isOverridden ? 'bg-ash/8 ring-1 ring-ash/20' : 'hover:bg-ash/5'}`}>
                    <ColorInput
                      label={COMP_LABELS[key]}
                      value={state.colors[key]}
                      onChange={(hex) => dispatch({ type: "SET_COMPLEMENTARY_OVERRIDE", key: k, value: hex })}
                    />
                    {isOverridden && (
                      <button type="button"
                        onClick={() => dispatch({ type: "RESET_COMPLEMENTARY_OVERRIDE", key: k })}
                        className="absolute top-0.5 right-0.5 p-0.5 text-ash/30 hover:text-bone transition-colors cursor-pointer"
                        title="Reset to generated"
                      >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                        </svg>
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )

          return (
            <div className="space-y-3">
              {renderColorRow(BASE_KEYS)}
              {renderColorRow(SEMANTIC_KEYS)}
            </div>
          )
        })()}

        {!state.colorTone && (
          <p className="text-ash/25 text-xs italic">Select a tone to auto-generate surface and semantic colors.</p>
        )}
      </div>
    </div>
  )
}
