/**
 * @file Wizard step for typography and font configuration
 * @module components/step-typography
 * @category wizard
 */
import type { WizardState, WizardAction } from '../types/wizard'
import {
  FONT_PRESETS,
  buildFontGroups,
} from '../data/font-presets'
import { isFontAvailable } from '../core/tokens/font-lookup'
import { SCALE_FACTORS, buildScale } from '../core/tokens/scale-presets'
import { OptionPill } from './ui/OptionPill'
import { SectionHeader } from './ui/SectionHeader'
import { FontPreview } from './ui/FontPreview'

interface StepTypographyProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

const PREVIEW_TOKENS = [
  'heading-hero', 'heading-xxl', 'heading-xl',
  'body-lg', 'code-md',
]

export function StepTypography({ state, dispatch }: StepTypographyProps) {
  const { headingFont, bodyFont, monoFont, scalePreset } = state.typography
  const factor = SCALE_FACTORS[scalePreset] ?? 1.0
  const scale = buildScale(headingFont, bodyFont, monoFont, factor, state.figmaAvailableFonts)
  const previewEntries = scale.filter(e => PREVIEW_TOKENS.includes(e.name))
  const groups = buildFontGroups(state.figmaAvailableFonts)
  const fontsReady = state.figmaAvailableFonts.length > 0
  const presets = FONT_PRESETS.map((preset) => ({
    ...preset,
    available: !fontsReady || (
      isFontAvailable(preset.typography.headingFont ?? '', state.figmaAvailableFonts)
      && isFontAvailable(preset.typography.bodyFont ?? '', state.figmaAvailableFonts)
      && isFontAvailable(preset.typography.monoFont ?? '', state.figmaAvailableFonts)
    ),
  }))

  return (
    <div className="flex flex-col lg:flex-row gap-6 pb-4 max-w-3xl mx-auto">
      {/* Left: Selection */}
      <div className="flex flex-col gap-4 lg:w-1/2">
        <div>
          <h2 className="text-bone text-sm font-medium mb-0.5">Typography</h2>
          <p className="text-ash/50 text-[11px]">Select font families and a type scale from the connected Figma session. Preview updates live.</p>
        </div>

        <div className="border border-ash/10 rounded-sm p-3 bg-black/20">
          <div className="text-[10px] uppercase tracking-[0.24em] text-ash/40 mb-2">Figma Fonts</div>
          {state.figmaFontsLoading && (
            <div className="text-[11px] text-ash/50">Loading available fonts from the joined Figma channel...</div>
          )}
          {!state.figmaFontsLoading && state.figmaFontsError && (
            <div className="text-[11px] text-red-400">{state.figmaFontsError}</div>
          )}
          {!state.figmaFontsLoading && !state.figmaFontsError && fontsReady && (
            <div className="text-[11px] text-green-400">
              {state.figmaAvailableFonts.length} font families available in this Figma session.
            </div>
          )}
          {!state.figmaFontsLoading && !state.figmaFontsError && !fontsReady && (
            <div className="text-[11px] text-ash/50">
              Join a Figma channel first. Typography choices unlock only after Schwarzgewalt reads that file&apos;s live font registry.
            </div>
          )}
        </div>

        {/* Font Presets */}
        <div>
          <SectionHeader>Presets</SectionHeader>
          <div className="flex flex-wrap gap-2">
            {presets.map(preset => (
              <OptionPill
                key={preset.key}
                label={preset.label}
                isSelected={
                  headingFont === preset.typography.headingFont
                  && bodyFont === preset.typography.bodyFont
                }
                onClick={() => dispatch({ type: "APPLY_FONT_PRESET", typography: preset.typography })}
              />
            ))}
          </div>
        </div>

        {/* Font Selects */}
        <div className="flex flex-col gap-3">
          <FontSelect
            label="Heading Font"
            value={headingFont}
            brandFonts={groups.brandHeadingFonts}
            otherFonts={groups.otherHeadingFonts}
            onChange={(font) => dispatch({ type: "SET_HEADING_FONT", font })}
            disabled={!fontsReady || state.figmaFontsLoading}
          />
          <FontSelect
            label="Body Font"
            value={bodyFont}
            brandFonts={groups.brandBodyFonts}
            otherFonts={groups.otherBodyFonts}
            onChange={(font) => dispatch({ type: "SET_BODY_FONT", font })}
            disabled={!fontsReady || state.figmaFontsLoading}
          />
          <FontSelect
            label="Mono Font"
            value={monoFont}
            brandFonts={groups.brandMonoFonts}
            otherFonts={groups.otherMonoFonts}
            onChange={(font) => dispatch({ type: "SET_MONO_FONT", font })}
            disabled={!fontsReady || state.figmaFontsLoading}
          />
        </div>

        {/* Scale Preset */}
        <div>
          <SectionHeader>Scale</SectionHeader>
          <div className="flex flex-wrap gap-2">
            {Object.keys(SCALE_FACTORS).map(key => (
              <OptionPill
                key={key}
                label={key.charAt(0).toUpperCase() + key.slice(1)}
                isSelected={scalePreset === key}
                onClick={() => dispatch({ type: "SET_SCALE_PRESET", preset: key })}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Right: Live Preview */}
      <div className="flex flex-col gap-4 lg:w-1/2 lg:border-l lg:border-ash/10 lg:pl-6">
        <SectionHeader>Live Preview</SectionHeader>
        {previewEntries.map(entry => (
          <FontPreview
            key={entry.name}
            fontFamily={entry.fontFamily}
            fontSize={entry.fontSize}
            fontWeight={entry.fontWeight}
            label={`${entry.name}  ${entry.fontSize}px`}
          />
        ))}
      </div>
    </div>
  )
}

function FontSelect({ label, value, brandFonts, otherFonts, onChange, disabled = false }: {
  label: string
  value: string
  brandFonts: string[]
  otherFonts: string[]
  onChange: (v: string) => void
  disabled?: boolean
}) {
  const allFonts = [...brandFonts, ...otherFonts]

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-ash/60">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || allFonts.length === 0}
        className="bg-obsidian text-bone text-sm border border-ash/20 rounded-default px-3 py-2
          focus:border-ash/40 outline-none transition-colors cursor-pointer
          disabled:cursor-not-allowed disabled:text-ash/20 disabled:bg-black/10"
      >
        {allFonts.length === 0 && (
          <option value="">No Figma fonts loaded</option>
        )}
        {brandFonts.length > 0 && (
          <optgroup label="Kraftreich Brand">
            {brandFonts.map(font => (
              <option key={font} value={font}>{font}</option>
            ))}
          </optgroup>
        )}
        <optgroup label="Google Fonts">
          {otherFonts.map(font => (
            <option key={font} value={font}>{font}</option>
          ))}
        </optgroup>
      </select>
    </div>
  )
}
