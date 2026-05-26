/**
 * @file Wizard step for design system style selection
 * @module components/step-style
 * @category wizard
 */
import { useState, useCallback, useEffect, useMemo } from 'react'
import type { WizardState, WizardAction, TreatmentKey, ThemeMode } from '../types/wizard'
import { buildSystemTokens } from '../core/tokens/system-token-builder'
import {
  runStylePreflight,
  generateShadeScaleShifts,
  injectThemeModes,
  applyTreatment,
} from '../engine/Style'
import type { FigmaApiResponse, PreflightCheck } from '../engine/Style'
import { THEME_MODE_LABELS, THEME_MODE_DESCRIPTIONS } from '../types/wizard'
import { CORE_TREATMENTS, CURATED_TREATMENTS } from '../data/treatment-presets'
import type { TreatmentPreset } from '../data/treatment-presets'
import { useComponentSets } from './useComponentSets'
import type { ComponentSetInfo } from '../engine/Style/Treatment/component-discovery'

const SCOPED_TREATMENTS: ReadonlySet<TreatmentKey> = new Set(['soft', 'glassmorphism', 'neumorphism'])

interface StepStyleProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

function TreatmentIcon({ treatmentKey }: { treatmentKey: TreatmentKey }) {
  switch (treatmentKey) {
    case 'flat':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect x="4" y="8" width="24" height="16" rx="3" fill="currentColor" opacity="0.9" />
        </svg>
      )
    case 'soft':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect x="4" y="10" width="24" height="14" rx="7" fill="currentColor" opacity="0.15" />
          <rect x="4" y="8" width="24" height="14" rx="7" fill="currentColor" opacity="0.9" />
        </svg>
      )
    case 'glassmorphism':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect x="4" y="8" width="24" height="16" rx="6" fill="currentColor" opacity="0.08" />
          <rect x="4" y="8" width="24" height="16" rx="6" stroke="currentColor" opacity="0.25" strokeWidth="1" />
          <rect x="8" y="12" width="16" height="8" rx="3" fill="currentColor" opacity="0.12" />
        </svg>
      )
    case 'neumorphism':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect x="4" y="4" width="24" height="24" rx="8" fill="currentColor" opacity="0.08" />
          <rect x="5" y="5" width="22" height="22" rx="7" fill="none" stroke="currentColor" opacity="0.15" strokeWidth="1" />
          <circle cx="16" cy="16" r="6" fill="currentColor" opacity="0.12" />
          <circle cx="14" cy="14" r="4" fill="currentColor" opacity="0.06" />
        </svg>
      )
  }
}

function ThemeModeCard({
  mode,
  isSelected,
  onSelect,
}: {
  mode: ThemeMode
  isSelected: boolean
  onSelect: () => void
}) {
  return (
    <button
      onClick={onSelect}
      className={`
        flex items-center gap-3 p-3 rounded-sm border text-left transition-all duration-200
        ${isSelected
          ? 'border-bone/40 bg-bone/5'
          : 'border-ash/10 bg-obsidian/40 hover:border-ash/25 hover:bg-obsidian/60'
        }
      `}
    >
      <div className={`
        w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0
        ${isSelected ? 'border-bone' : 'border-ash/30'}
      `}>
        {isSelected && <div className="w-2 h-2 rounded-full bg-bone" />}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className={`text-xs font-medium ${isSelected ? 'text-bone' : 'text-ash/70'}`}>
          {THEME_MODE_LABELS[mode]}
        </span>
        <span className="text-[10px] text-ash/40">
          {THEME_MODE_DESCRIPTIONS[mode]}
        </span>
      </div>
    </button>
  )
}

function TreatmentCard({
  preset,
  isSelected,
  onSelect,
}: {
  preset: TreatmentPreset
  isSelected: boolean
  onSelect: () => void
}) {
  return (
    <button
      onClick={onSelect}
      className={`
        flex flex-col items-center gap-1.5 p-3 rounded-sm border text-center transition-all duration-200
        ${isSelected
          ? 'border-bone/40 bg-bone/5'
          : 'border-ash/10 bg-obsidian/40 hover:border-ash/25 hover:bg-obsidian/60'
        }
      `}
    >
      <div className={`
        w-10 h-10 rounded-sm flex items-center justify-center
        ${isSelected ? 'bg-bone/10 text-bone' : 'bg-ash/5 text-ash/50'}
      `}>
        <TreatmentIcon treatmentKey={preset.key} />
      </div>
      <div className="flex items-center gap-1">
        <span className={`text-xs font-medium ${isSelected ? 'text-bone' : 'text-ash/70'}`}>
          {preset.name}
        </span>
        {isSelected && (
          <svg width="10" height="10" viewBox="0 0 14 14" fill="none" className="text-green-400 shrink-0">
            <path d="M3 7l3 3L11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </button>
  )
}

function TreatmentScopePanel({
  treatmentKey,
  treatmentLabel,
  componentSets,
  scope,
  status,
  error,
  onToggleComponent,
  onSelectAll,
  onClear,
  onRefresh,
}: {
  treatmentKey: TreatmentKey
  treatmentLabel: string
  componentSets: readonly ComponentSetInfo[]
  scope: readonly string[]
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  onToggleComponent: (componentKey: string) => void
  onSelectAll: () => void
  onClear: () => void
  onRefresh: () => void
}) {
  const [filter, setFilter] = useState('')
  const [expanded, setExpanded] = useState(true)
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return componentSets
    return componentSets.filter((c) => c.name.toLowerCase().includes(q) || c.key.toLowerCase().includes(q))
  }, [componentSets, filter])

  return (
    <div className="rounded-sm border border-ash/15 bg-obsidian/40 p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          aria-expanded={expanded}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            className={`text-ash/60 transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
          >
            <path d="M3 2l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-xs font-medium text-bone">{treatmentLabel}</span>
          <span className="text-[10px] text-ash/40">
            {scope.length} of {componentSets.length} selected
          </span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="text-[10px] text-ash/60 hover:text-bone transition-colors"
            disabled={status !== 'success'}
          >
            Select all
          </button>
          <span className="text-ash/20">·</span>
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] text-ash/60 hover:text-bone transition-colors"
            disabled={scope.length === 0}
          >
            Clear
          </button>
          <span className="text-ash/20">·</span>
          <button
            type="button"
            onClick={onRefresh}
            className="text-[10px] text-ash/60 hover:text-bone transition-colors"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      {expanded && status === 'loading' && componentSets.length === 0 && (
        <div className="text-[11px] text-ash/40">Fetching component sets from Figma...</div>
      )}
      {expanded && status === 'error' && (
        <div className="text-[11px] text-red-400">{error ?? 'Failed to fetch component sets.'}</div>
      )}

      {expanded && componentSets.length > 0 && (
        <>
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter components..."
            className="w-full px-2 py-1 rounded-sm bg-obsidian/60 border border-ash/15 text-bone text-[11px] placeholder:text-ash/30 focus:outline-none focus:border-ash/40"
          />
          <div className="max-h-56 overflow-y-auto pr-1 grid grid-cols-2 gap-x-3 gap-y-1">
            {filtered.map((c) => {
              const checked = scope.includes(c.key)
              return (
                <label
                  key={c.id}
                  className="flex items-center gap-2 text-[11px] cursor-pointer group"
                  data-treatment={treatmentKey}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleComponent(c.key)}
                    className="w-3.5 h-3.5 rounded-sm border border-ash/30 bg-obsidian accent-ash shrink-0"
                  />
                  <span className={`truncate ${checked ? 'text-bone' : 'text-ash/60 group-hover:text-ash/80'}`}>
                    {c.name}
                  </span>
                </label>
              )
            })}
            {filtered.length === 0 && (
              <div className="text-[11px] text-ash/30 col-span-2">No components match the filter.</div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function StatusBlock({ checks, message, type }: {
  checks: PreflightCheck[]
  message: string | null
  type: 'idle' | 'running' | 'success' | 'error'
}) {
  return (
    <>
      {checks.length > 0 && (
        <div className="flex flex-col gap-1">
          {checks.map((check) => (
            <div key={check.label} className="flex items-center gap-2 text-[11px]">
              <span className={check.passed ? 'text-green-400' : 'text-red-400'}>
                {check.passed ? '\u2713' : '\u2717'}
              </span>
              <span className="text-ash/60">{check.label}</span>
              <span className="text-ash/40">{check.detail}</span>
            </div>
          ))}
        </div>
      )}
      {message && (
        <div className={`text-xs ${
          type === 'success' ? 'text-green-400' :
          type === 'error' ? 'text-red-400' :
          'text-ash/50'
        }`}>
          {message}
        </div>
      )}
    </>
  )
}

export function StepStyle({ state, dispatch }: StepStyleProps) {
  const allTreatments = [...CORE_TREATMENTS, ...CURATED_TREATMENTS]

  // Theme state
  const [applyingTheme, setApplyingTheme] = useState(false)
  const [themeMessage, setThemeMessage] = useState<string | null>(null)
  const [themeStatus, setThemeStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle')
  const [themeChecks, setThemeChecks] = useState<PreflightCheck[]>([])

  // Treatment state
  const [applyingTreatment, setApplyingTreatment] = useState(false)
  const [treatmentMessage, setTreatmentMessage] = useState<string | null>(null)
  const [treatmentStatus, setTreatmentStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle')

  const activeTreatments = Object.keys(state.treatmentScopes) as TreatmentKey[]
  const hasApplicableScope = activeTreatments.some(
    (t) => SCOPED_TREATMENTS.has(t) && (state.treatmentScopes[t]?.length ?? 0) > 0,
  )
  const hasTreatment = hasApplicableScope

  const componentSetsApi = useComponentSets(callFigmaTool)
  const needsComponentSets = activeTreatments.some((t) => SCOPED_TREATMENTS.has(t))

  useEffect(() => {
    if (needsComponentSets && componentSetsApi.status === 'idle') {
      void componentSetsApi.fetch()
    }
  }, [needsComponentSets, componentSetsApi])

  // --- Apply Theme ---
  const handleApplyTheme = useCallback(async () => {
    if (state.selectedThemeMode === 'standard') {
      setThemeStatus('success')
      setThemeMessage('Standard mode — no additional modes needed.')
      return
    }

    setApplyingTheme(true)
    setThemeStatus('running')
    setThemeMessage('Running preflight checks...')
    setThemeChecks([])

    try {
      const preflight = await runStylePreflight(callFigmaTool)
      setThemeChecks(preflight.checks)

      if (!preflight.ready) {
        const failed = preflight.checks.filter((c) => !c.passed).map((c) => c.label).join(', ')
        setThemeStatus('error')
        setThemeMessage(`Preflight failed: ${failed}`)
        return
      }

      if (!preflight.collection) {
        setThemeStatus('error')
        setThemeMessage('No collection found.')
        return
      }

      setThemeMessage('Generating theme overrides...')
      const tokens = buildSystemTokens(state)
      const allScales = [
        ...tokens.color.coreScales,
        ...tokens.color.semanticScales,
        ...tokens.color.neutralScales,
      ]
      const shifts = generateShadeScaleShifts(allScales, tokens.color.utilityColors)

      setThemeMessage(`Injecting ${shifts.overrides.length} overrides into Light + Dark modes...`)
      const injection = await injectThemeModes({
        callFigmaTool,
        collectionId: preflight.collection.id,
        overrides: shifts.overrides,
        skippedConstants: shifts.skippedConstants,
      })

      if (injection.failures.includes('FREE_PLAN_LIMIT')) {
        setThemeStatus('error')
        setThemeMessage('Figma Free plan supports only 1 mode per collection. Upgrade to Professional to use Light + Dark theme modes.')
        return
      }

      if (injection.failures.length > 0) {
        setThemeStatus('error')
        setThemeMessage(`Partial: ${injection.overridesApplied} applied, ${injection.failures.length} failed. ${injection.failures[0] ?? ''}`)
        return
      }

      setThemeStatus('success')
      setThemeMessage(`Theme modes created. ${injection.overridesApplied} overrides applied.`)
    } catch (err) {
      setThemeStatus('error')
      setThemeMessage(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setApplyingTheme(false)
    }
  }, [state])

  // --- Apply Treatment (multi, scoped) ---
  const handleApplyTreatment = useCallback(async () => {
    setApplyingTreatment(true)
    setTreatmentStatus('running')
    setTreatmentMessage('Applying treatments...')

    try {
      const targets = activeTreatments.filter((t) => SCOPED_TREATMENTS.has(t))
      if (targets.length === 0) {
        setTreatmentStatus('error')
        setTreatmentMessage('No scoped treatment selected. Activate Soft, Glassmorphism, or Neumorphism and pick components.')
        return
      }

      const summary: string[] = []
      const allFailures: string[] = []
      let totalApplied = 0
      let totalSkipped = 0

      for (const treatment of targets) {
        const scope = state.treatmentScopes[treatment] ?? []
        if (scope.length === 0) {
          summary.push(`${treatment}: skipped (no components selected)`)
          continue
        }

        setTreatmentMessage(`Applying ${treatment} to ${scope.length} component(s)...`)
        const result = await applyTreatment(
          callFigmaTool,
          treatment,
          (msg) => setTreatmentMessage(`[${treatment}] ${msg}`),
          {
            surfaceColor: state.colors.surface,
            allowedKeys: new Set(scope),
          },
        )

        totalApplied += result.applied
        totalSkipped += result.skipped
        summary.push(`${treatment}: ${result.applied} applied, ${result.skipped} skipped`)
        if (result.failures.length > 0) {
          allFailures.push(`${treatment}: ${result.failures[0]}`)
        }
      }

      if (allFailures.length > 0) {
        setTreatmentStatus('error')
        setTreatmentMessage(`${totalApplied} applied, ${allFailures.length} treatment(s) had issues. ${allFailures[0]}`)
        return
      }

      setTreatmentStatus('success')
      setTreatmentMessage(`Done. ${summary.join(' · ')}. Total: ${totalApplied} applied, ${totalSkipped} skipped.`)
    } catch (err) {
      setTreatmentStatus('error')
      setTreatmentMessage(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setApplyingTreatment(false)
    }
  }, [activeTreatments, state.treatmentScopes, state.colors.surface])

  return (
    <div className="h-full flex flex-col gap-5 max-w-4xl mx-auto">
      <div>
        <h2 className="text-bone text-sm font-medium mb-0.5">Style</h2>
        <p className="text-ash/50 text-[11px]">
          Configure theme modes and visual treatment for your design system.
        </p>
      </div>

      {/* Skip Styling Checkbox */}
      <label className="flex items-center gap-3 shrink-0 p-3 rounded-sm border border-ash/10 bg-obsidian/40 cursor-pointer group hover:border-ash/25 transition-all duration-200">
        <input
          type="checkbox"
          checked={state.skipStyling}
          onChange={(e) => dispatch({ type: 'SET_SKIP_STYLING', value: e.target.checked })}
          className="w-4 h-4 rounded-sm border border-ash/30 bg-obsidian accent-ash"
        />
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-bone/70 group-hover:text-bone transition-colors">
            No styling needed
          </span>
          <span className="text-[10px] text-ash/40">
            Skip theme and treatment configuration
          </span>
        </div>
      </label>

      {/* Theme Mode Selection + Apply Theme */}
      <div className={`shrink-0 ${state.skipStyling ? 'opacity-30 pointer-events-none' : ''}`}>
        <h3 className="text-ash/60 text-xs font-medium uppercase tracking-wider mb-2 pb-1 border-b border-ash/10">
          Theme Modes
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {(['standard', 'multi'] as const).map(mode => (
            <ThemeModeCard
              key={mode}
              mode={mode}
              isSelected={state.selectedThemeMode === mode}
              onSelect={() => dispatch({ type: 'SET_THEME_MODE', mode })}
            />
          ))}
        </div>
        <button
          disabled={applyingTheme}
          onClick={handleApplyTheme}
          className={`
            w-full mt-3 py-2.5 rounded-sm text-sm font-bold uppercase tracking-wider
            transition-all duration-200
            ${applyingTheme
              ? 'bg-ash/10 text-ash/20 cursor-not-allowed'
              : 'bg-bone text-obsidian hover:opacity-90'
            }
          `}
        >
          {applyingTheme ? 'Applying...' : 'Apply Theme'}
        </button>
        <div className="mt-2 flex flex-col gap-1">
          <StatusBlock checks={themeChecks} message={themeMessage} type={themeStatus} />
        </div>
      </div>

      {/* Treatment Selection + Apply Treatment */}
      <div className={`shrink-0 ${state.skipStyling ? 'opacity-30 pointer-events-none' : ''}`}>
        <h3 className="text-ash/60 text-xs font-medium uppercase tracking-wider mb-2 pb-1 border-b border-ash/10">
          Treatment Style
        </h3>
        <div className="grid grid-cols-4 gap-2">
          {allTreatments.map(preset => (
            <TreatmentCard
              key={preset.key}
              preset={preset}
              isSelected={preset.key in state.treatmentScopes}
              onSelect={() => dispatch({ type: 'TOGGLE_TREATMENT', treatment: preset.key })}
            />
          ))}
        </div>

        {/* Per-treatment component scope panels */}
        {activeTreatments.filter((t) => SCOPED_TREATMENTS.has(t)).length > 0 && (
          <div className="mt-3 flex flex-col gap-2">
            {activeTreatments
              .filter((t) => SCOPED_TREATMENTS.has(t))
              .map((t) => {
                const preset = allTreatments.find((p) => p.key === t)
                if (!preset) return null
                const scope = state.treatmentScopes[t] ?? []
                return (
                  <TreatmentScopePanel
                    key={t}
                    treatmentKey={t}
                    treatmentLabel={preset.name}
                    componentSets={componentSetsApi.componentSets}
                    scope={scope}
                    status={componentSetsApi.status}
                    error={componentSetsApi.error}
                    onToggleComponent={(componentKey) =>
                      dispatch({ type: 'TOGGLE_COMPONENT_IN_TREATMENT', treatment: t, componentKey })
                    }
                    onSelectAll={() => {
                      const current = new Set(scope)
                      for (const c of componentSetsApi.componentSets) {
                        if (!current.has(c.key)) {
                          dispatch({ type: 'TOGGLE_COMPONENT_IN_TREATMENT', treatment: t, componentKey: c.key })
                        }
                      }
                    }}
                    onClear={() => {
                      for (const k of scope) {
                        dispatch({ type: 'TOGGLE_COMPONENT_IN_TREATMENT', treatment: t, componentKey: k })
                      }
                    }}
                    onRefresh={() => { void componentSetsApi.refresh() }}
                  />
                )
              })}
          </div>
        )}

        <button
          disabled={!hasTreatment || applyingTreatment}
          onClick={handleApplyTreatment}
          className={`
            w-full mt-3 py-2.5 rounded-sm text-sm font-bold uppercase tracking-wider
            transition-all duration-200
            ${hasTreatment && !applyingTreatment
              ? 'bg-bone text-obsidian hover:opacity-90'
              : 'bg-ash/10 text-ash/20 cursor-not-allowed'
            }
          `}
        >
          {applyingTreatment ? 'Applying...' : 'Apply Treatment'}
        </button>
        {treatmentMessage && (
          <div className={`text-xs mt-2 ${
            treatmentStatus === 'success' ? 'text-green-400' :
            treatmentStatus === 'error' ? 'text-red-400' :
            'text-ash/50'
          }`}>
            {treatmentMessage}
          </div>
        )}
      </div>
    </div>
  )
}

async function callFigmaTool(tool: string, params?: Record<string, unknown>): Promise<FigmaApiResponse> {
  try {
    const response = await fetch('/api/figma', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool, params }),
    })
    const payload = await response.json() as FigmaApiResponse
    return payload
  } catch {
    return { ok: false, error: 'Network error' }
  }
}
