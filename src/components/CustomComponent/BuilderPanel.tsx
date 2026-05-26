/**
 * @file Phase 2 (Builder) panel -- preview + DS adaptation (colors + numeric only after Phase 5)
 * @module components/custom-component/builder-panel
 * @category component
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 5.c -- (Step 6) per-sub-property override UI. Each elevation row expands
 *              into N layers x {offset-x, offset-y, blur, spread, color} pickers; each slot can
 *              bind to ANY DS variable matching its resolved type. Overrides merge with the
 *              row's preset choice for both Figma emit and Adapted preview composition.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import type { WizardState, WizardAction } from '../../types/wizard'
import type { SystemTokenEntry, TokenOverrideValue } from '../../types/custom-component'
import { SectionHeader } from '../ui/SectionHeader'
import { PreviewIframe } from './PreviewIframe'
import {
  loadSystemTokensFromManifest,
  loadTextStylesFromManifest,
  snapColorsInCss,
  snapNumericInCss,
  type ColorSnap,
  type ColorUsage,
  type NumericSnap,
  type NumericUsage,
  type TextStyleEntry,
} from '../../engine/CustomComponent'
import { snapTextInCss, type TextSnap, type TextUsage } from '../../engine/CustomComponent/phase3-content/snap-text'
import { snapElevationInCss, formatElevationSignature, type ElevationSnap } from '../../engine/CustomComponent/phase3-content/snap-elevation'
import { DISCOVER_TEXT_STYLES_SCRIPT } from '../../engine/CustomComponent/phase3-content/discover-text-styles'
import { DISCOVER_ELEVATION_TOKENS_SCRIPT, type DiscoveredElevationTokens, type DiscoveredElevationVariable } from '../../engine/CustomComponent/phase3-content/discover-elevation-tokens'
import { composeShadowCssFromPreset, buildElevationOverrideCss, type PropertyOverrideMap } from '../../engine/CustomComponent/phase3-content/compose-shadow-css'
import { hexToLab, deltaE } from '../../engine/CustomComponent/shared/color-distance'

interface BuilderPanelProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

type PreviewMode = 'original' | 'adapted'

export function BuilderPanel({ state, dispatch }: BuilderPanelProps) {
  const cc = state.customComponent
  const { html, css, systemTokens, tokenOverrides, textStyles, textStyleOverrides, elevationTokens, elevationOverrides, elevationPropertyOverrides } = cc
  const [previewMode, setPreviewMode] = useState<PreviewMode>('original')
  const [pickerForKey, setPickerForKey] = useState<string | null>(null)
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set())
  const [openSection, setOpenSection] = useState<'colors' | 'numeric' | 'text' | 'elevation'>('colors')

  const hasInput = useMemo(() => html.trim().length > 0 && css.trim().length > 0, [html, css])

  useEffect(() => {
    if (cc.systemTokens.length === 0) {
      try {
        const tokens = loadSystemTokensFromManifest()
        dispatch({ type: 'SET_CUSTOM_COMPONENT_SYSTEM_TOKENS', tokens })
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        dispatch({ type: 'SET_CUSTOM_COMPONENT_SYSTEM_TOKENS_ERROR', error: message })
      }
    }
    if (cc.textStyles.length === 0) {
      // Discover the CURRENT file's local text styles via use_figma. The static manifest
      // (docs/discovery/text-styles.json) is generated from a different file and its ids do
      // not exist in the user's working file -- setTextStyleIdAsync would fail with
      // "Cannot find style". Fall back to manifest only when the bridge call errors.
      void (async () => {
        try {
          const res = await fetch('/api/figma', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ tool: 'use_figma', params: { code: DISCOVER_TEXT_STYLES_SCRIPT, skillNames: 'figma-use' } }),
          })
          if (!res.ok) throw new Error('discover http ' + res.status)
          const raw = await res.json() as { ok?: boolean; result?: unknown }
          const inner = (raw as { result?: { result?: unknown } }).result?.result ?? raw.result
          const parsed = (typeof inner === 'string' ? JSON.parse(inner) : inner) as { textStyles?: { id: string; name: string }[] }
          if (parsed?.textStyles && parsed.textStyles.length > 0) {
            dispatch({ type: 'SET_CUSTOM_COMPONENT_TEXT_STYLES', styles: parsed.textStyles })
            return
          }
          throw new Error('discover returned no styles')
        } catch {
          try {
            const styles = loadTextStylesFromManifest()
            dispatch({ type: 'SET_CUSTOM_COMPONENT_TEXT_STYLES', styles })
          } catch {
            // non-fatal -- picker just stays empty
          }
        }
      })()
    }
    if (cc.elevationTokens === null) {
      // Live-discover elevation-related variables in the connected Figma file. Treatment
      // (neumorphism / glassmorphism / default elevation) is inferred from namespace presence;
      // the result drives the Elevation tab picker in Steps 5-6. Non-fatal: a discovery failure
      // leaves the picker disabled but the rest of the build still runs.
      void (async () => {
        try {
          const res = await fetch('/api/figma', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ tool: 'use_figma', params: { code: DISCOVER_ELEVATION_TOKENS_SCRIPT, skillNames: 'figma-use' } }),
          })
          if (!res.ok) throw new Error('elevation discover http ' + res.status)
          const raw = await res.json() as { ok?: boolean; result?: unknown; error?: string }
          if (raw.ok === false) throw new Error(raw.error ?? 'bridge error')
          const inner = (raw as { result?: { result?: unknown } }).result?.result ?? raw.result
          const parsed = (typeof inner === 'string' ? JSON.parse(inner) : inner) as DiscoveredElevationTokens | { error?: string }
          if (parsed && typeof parsed === 'object' && 'error' in parsed && parsed.error) throw new Error(String(parsed.error))
          console.log('[elevation] discovered', parsed)
          dispatch({ type: 'SET_CUSTOM_COMPONENT_ELEVATION_TOKENS', tokens: parsed as DiscoveredElevationTokens })
        } catch (err) {
          console.warn('[elevation] discover failed:', err)
          dispatch({ type: 'SET_CUSTOM_COMPONENT_ELEVATION_TOKENS', tokens: { treatment: 'none', presets: [], allVariables: [] } })
        }
      })()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const colorTokens = useMemo(
    () => systemTokens.filter((t): t is SystemTokenEntry & { value: string } => t.type === 'color' && typeof t.value === 'string'),
    [systemTokens],
  )

  // Colour + numeric snaps run sequentially -- each rewrites its own properties only.
  const snaps = useMemo(() => {
    if (systemTokens.length === 0 || css.trim().length === 0) return null
    const colorPass = snapColorsInCss(css, systemTokens, { overrides: tokenOverrides })
    const numericPass = snapNumericInCss(colorPass.adaptedCss, systemTokens, { overrides: tokenOverrides })
    return {
      colors: colorPass.snaps,
      numeric: numericPass.snaps,
      adaptedCss: numericPass.adaptedCss,
    }
  }, [css, systemTokens, tokenOverrides])

  // Text-style snaps are derived from the raw CSS independently -- they identify candidate
  // font signatures the user can bind to a Figma text style. ContentPanel reads the same
  // overrides map and forwards the picked style key to the emitter, which binds it to every
  // created TEXT node in a single post-pass.
  const textSnaps: readonly TextSnap[] = useMemo(() => {
    if (css.trim().length === 0) return []
    return snapTextInCss(css)
  }, [css])

  // Elevation snaps -- one row per unique box-shadow signature. Read-only in this step; the
  // picker (treatment-aware Figma elevation tokens) lands in Step 4 + 5.
  const elevationSnaps: readonly ElevationSnap[] = useMemo(() => {
    if (css.trim().length === 0) return []
    return snapElevationInCss(css)
  }, [css])

  const counts = useMemo(() => {
    if (snaps === null) return { accepted: 0, total: 0 }
    let accepted = 0
    let total = 0
    for (const c of snaps.colors) { total += c.occurrences; accepted += c.usages.filter((u) => u.accepted).length }
    for (const n of snaps.numeric) { total += n.occurrences; accepted += n.usages.filter((u) => u.accepted).length }
    return { accepted, total }
  }, [snaps])

  const hasManualOverrides = Object.keys(tokenOverrides).length > 0

  // Elevation override CSS for the Adapted preview: for each snap with a picked preset, compose
  // a `box-shadow` value from the preset's resolved variable values, then emit one rule per
  // selector using that signature. The result is appended to adaptedCss so the iframe shows
  // the picked elevation live -- no Figma round-trip required.
  const elevationOverrideCss = useMemo(() => {
    if (elevationTokens === null) return ''
    const presetByKey = new Map(elevationTokens.presets.map((p) => [p.presetKey, p]))
    const varById = new Map(elevationTokens.allVariables.map((v) => [v.id, v]))
    const overrides: { selector: string; shadowCss: string }[] = []
    // Build a per-snap property-override map (layer-N:prop -> variable) for both scopes,
    // bulk first then per-usage replacing on top.
    const collectPropOverrides = (sigKey: string, usageKey: string): PropertyOverrideMap => {
      const out: Record<string, DiscoveredElevationVariable> = {}
      const sigPrefix = `sig:${sigKey}:`
      const usagePrefix = `eusage:${usageKey}:`
      for (const k of Object.keys(elevationPropertyOverrides)) {
        if (!k.startsWith(sigPrefix) && !k.startsWith(usagePrefix)) continue
        const slotKey = k.startsWith(sigPrefix) ? k.slice(sigPrefix.length) : k.slice(usagePrefix.length)
        const v = varById.get(elevationPropertyOverrides[k])
        if (v !== undefined) out[slotKey] = v
      }
      return out
    }
    for (const snap of elevationSnaps) {
      const bulk = elevationOverrides[`sig:${snap.signatureKey}`]
      for (const usage of snap.usages) {
        const perUsage = elevationOverrides[`eusage:${usage.usageKey}`]
        const pickedKey = perUsage ?? bulk
        const propOverrides = collectPropOverrides(snap.signatureKey, usage.usageKey)
        const hasPropOverrides = Object.keys(propOverrides).length > 0
        if ((typeof pickedKey !== 'string' || pickedKey.length === 0) && !hasPropOverrides) continue
        const preset = typeof pickedKey === 'string' ? presetByKey.get(pickedKey) ?? null : null
        // When there's no preset but property overrides exist, synthesise a "blank" preset so
        // the composer has a base to apply overrides on top of.
        const basePreset = preset ?? { presetKey: '__synthetic__', variables: [] }
        const shadowCss = composeShadowCssFromPreset(basePreset, propOverrides)
        if (shadowCss !== null) overrides.push({ selector: usage.selector, shadowCss })
      }
    }
    return buildElevationOverrideCss(overrides)
  }, [elevationTokens, elevationOverrides, elevationPropertyOverrides, elevationSnaps])

  const activeCss = useMemo(() => {
    const base = previewMode === 'adapted' && snaps !== null ? snaps.adaptedCss : css
    return elevationOverrideCss.length > 0 ? `${base}\n${elevationOverrideCss}` : base
  }, [previewMode, snaps, css, elevationOverrideCss])

  if (!hasInput) {
    return (
      <div className="border border-ash/20 rounded-default p-8 text-center text-ash/60 text-sm max-w-2xl">
        Paste HTML and CSS in the Details phase first.
      </div>
    )
  }

  const setOverride = (key: string, value: TokenOverrideValue | null) =>
    dispatch({ type: 'SET_CUSTOM_COMPONENT_TOKEN_OVERRIDE', key, value })

  const setTextStyleOverride = (key: string, styleId: string | null) =>
    dispatch({ type: 'SET_CUSTOM_COMPONENT_TEXT_STYLE_OVERRIDE', key, styleId })

  const setElevationOverride = (key: string, presetKey: string | null) =>
    dispatch({ type: 'SET_CUSTOM_COMPONENT_ELEVATION_OVERRIDE', key, presetKey })

  const setElevationPropertyOverride = (key: string, variableId: string | null) =>
    dispatch({ type: 'SET_CUSTOM_COMPONENT_ELEVATION_PROPERTY_OVERRIDE', key, variableId })

  const toggleExpanded = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  return (
    <div className="flex flex-col h-full w-full gap-4 min-h-0">
      <div className="flex items-center justify-between">
        <SectionHeader>Preview</SectionHeader>
        <div className="flex items-center gap-1 text-[11px] font-mono border border-ash/20 rounded-full p-0.5">
          <button
            type="button"
            onClick={() => setPreviewMode('original')}
            className={`px-3 py-1 rounded-full transition-colors ${
              previewMode === 'original' ? 'bg-bone text-obsidian' : 'text-ash/60 hover:text-bone'
            }`}
          >
            Original
          </button>
          <button
            type="button"
            disabled={snaps === null || counts.accepted === 0}
            onClick={() => setPreviewMode('adapted')}
            className={`px-3 py-1 rounded-full transition-colors ${
              previewMode === 'adapted' ? 'bg-bone text-obsidian' : 'text-ash/60 hover:text-bone disabled:hover:text-ash/30 disabled:text-ash/30 disabled:cursor-not-allowed'
            }`}
          >
            Adapted
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 flex-1 min-h-0">
        <div className="border border-ash/20 rounded-default overflow-hidden flex">
          <PreviewIframe html={html} css={css} cssOverride={previewMode === 'adapted' ? activeCss : undefined} />
        </div>

        <div className="border border-ash/20 rounded-default p-4 flex flex-col gap-3 overflow-hidden text-bone min-h-0">
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium uppercase tracking-wider">DS Adaptation</div>
            <div className="flex items-center gap-3">
              {hasManualOverrides && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'CLEAR_CUSTOM_COMPONENT_TOKEN_OVERRIDES' })}
                  className="text-[10px] uppercase tracking-wider text-ash/60 hover:text-bone underline"
                  title="Reset all manual overrides"
                >
                  Reset all
                </button>
              )}
              <div className="text-ash/50 text-[11px] font-mono">{counts.accepted}/{counts.total} snapped</div>
            </div>
          </div>

          <div className="flex items-center gap-0.5 text-[11px] font-mono border-b border-ash/15">
            <SectionTab label="Colors" count={snaps?.colors.length ?? 0} active={openSection === 'colors'} onClick={() => setOpenSection('colors')} />
            <SectionTab label="Spacing &amp; Size" count={snaps?.numeric.length ?? 0} active={openSection === 'numeric'} onClick={() => setOpenSection('numeric')} />
            <SectionTab label="Text Styles" count={textSnaps.length} active={openSection === 'text'} onClick={() => setOpenSection('text')} />
            <SectionTab label="Elevation" count={elevationSnaps.length} active={openSection === 'elevation'} onClick={() => setOpenSection('elevation')} />
          </div>

          <div className="flex-1 overflow-y-auto pr-1">
            {openSection === 'colors' && (
              snaps === null ? <div className="text-ash/40 text-[11px]">System tokens have not loaded yet.</div> : (
                <ColorList
                  snaps={snaps.colors}
                  expandedKeys={expandedKeys}
                  onToggleExpand={toggleExpanded}
                  pickerForKey={pickerForKey}
                  setPickerForKey={setPickerForKey}
                  colorTokens={colorTokens}
                  setOverride={setOverride}
                />
              )
            )}
            {openSection === 'numeric' && (
              snaps === null ? <div className="text-ash/40 text-[11px]">System tokens have not loaded yet.</div> : (
                <NumericList
                  snaps={snaps.numeric}
                  expandedKeys={expandedKeys}
                  onToggleExpand={toggleExpanded}
                  pickerForKey={pickerForKey}
                  setPickerForKey={setPickerForKey}
                  systemTokens={systemTokens}
                  setOverride={setOverride}
                />
              )
            )}
            {openSection === 'text' && (
              textStyles.length === 0
                ? <div className="text-ash/40 text-[11px]">No Figma text styles loaded. Check docs/discovery/text-styles.json.</div>
                : <TextStyleList
                    snaps={textSnaps}
                    expandedKeys={expandedKeys}
                    onToggleExpand={toggleExpanded}
                    pickerForKey={pickerForKey}
                    setPickerForKey={setPickerForKey}
                    textStyles={textStyles}
                    overrides={textStyleOverrides}
                    setOverride={setTextStyleOverride}
                  />
            )}
            {openSection === 'elevation' && (
              <ElevationList
                snaps={elevationSnaps}
                tokens={elevationTokens}
                overrides={elevationOverrides}
                setOverride={setElevationOverride}
                propertyOverrides={elevationPropertyOverrides}
                setPropertyOverride={setElevationPropertyOverride}
                pickerForKey={pickerForKey}
                setPickerForKey={setPickerForKey}
                expandedKeys={expandedKeys}
                onToggleExpand={toggleExpanded}
              />
            )}
          </div>

          <div className="text-ash/40 text-[11px] pt-2 border-t border-ash/10">
            Click xN to expand per-usage controls. Each section has its own tolerance.
          </div>
        </div>
      </div>
    </div>
  )
}

function SectionTab({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2 py-1.5 transition-colors ${
        active ? 'text-bone border-b border-bone -mb-px' : 'text-ash/50 hover:text-bone'
      }`}
    >
      {label} <span className="text-ash/40">({count})</span>
    </button>
  )
}

interface CommonRowProps {
  expandedKeys: Set<string>
  onToggleExpand: (key: string) => void
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  setOverride: (key: string, value: TokenOverrideValue | null) => void
}

// ===== Colors =====

interface ColorListProps extends CommonRowProps {
  snaps: readonly ColorSnap[]
  colorTokens: readonly (SystemTokenEntry & { value: string })[]
}

function ColorList({ snaps, expandedKeys, onToggleExpand, pickerForKey, setPickerForKey, colorTokens, setOverride }: ColorListProps) {
  if (snaps.length === 0) return <div className="text-ash/40 text-[11px]">No color literals detected.</div>
  return (
    <ul className="flex flex-col gap-1">
      {snaps.map((s) => (
        <ColorHexRow
          key={s.rawHex ?? s.raw}
          snap={s}
          expanded={s.rawHex !== null && expandedKeys.has(`color:${s.rawHex}`)}
          onToggleExpand={() => s.rawHex !== null && onToggleExpand(`color:${s.rawHex}`)}
          pickerForKey={pickerForKey}
          setPickerForKey={setPickerForKey}
          colorTokens={colorTokens}
          setOverride={setOverride}
        />
      ))}
    </ul>
  )
}

function ColorHexRow({ snap, expanded, onToggleExpand, pickerForKey, setPickerForKey, colorTokens, setOverride }: {
  snap: ColorSnap
  expanded: boolean
  onToggleExpand: () => void
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  colorTokens: readonly (SystemTokenEntry & { value: string })[]
  setOverride: (key: string, value: TokenOverrideValue | null) => void
}) {
  const hexKey = `hex:${snap.rawHex ?? ''}`
  const isPickerOpen = pickerForKey === hexKey
  const isSkipped = snap.hexLevelManual && !snap.hexLevelAccepted
  const hasUsageOverrides = snap.usages.some((u) => u.manualPerUsage)

  return (
    <li className="flex flex-col">
      <div className="relative flex items-center gap-2 text-[11px] font-mono py-0.5">
        <span className="inline-block w-4 h-4 rounded border border-ash/20 shrink-0" style={{ backgroundColor: snap.rawHex ?? 'transparent' }} />
        <span className="text-ash/70 w-16 shrink-0">{snap.rawHex ?? snap.raw}</span>
        <span className="text-ash/30 shrink-0">-&gt;</span>

        {snap.hexLevelTokenName === null ? (
          <span className="text-red-400/80 flex-1 truncate">no token candidate</span>
        ) : (
          <button
            type="button"
            onClick={() => setPickerForKey(isPickerOpen ? null : hexKey)}
            className="flex items-center gap-2 flex-1 min-w-0 hover:bg-ash/5 rounded px-1 -mx-1 py-0.5 transition-colors"
          >
            <span className="inline-block w-4 h-4 rounded border border-ash/20 shrink-0" style={{ backgroundColor: snap.hexLevelTokenHex ?? 'transparent' }} />
            <span className={`flex-1 truncate text-left ${
              isSkipped ? 'text-ash/30 line-through'
              : snap.hexLevelManual ? 'text-amber-300'
              : snap.hexLevelAccepted ? 'text-bone'
              : 'text-amber-400/80'
            }`}>{snap.hexLevelTokenName}</span>
            <span className={`text-[10px] ${snap.hexLevelAccepted ? 'text-ash/50' : 'text-amber-400/60'}`}>dE {snap.hexLevelDistance.toFixed(1)}</span>
          </button>
        )}

        <ExpandButton expanded={expanded} occurrences={snap.occurrences} onToggle={onToggleExpand} />
        <RowActions
          showSkip={!isSkipped && snap.rawHex !== null}
          onSkip={() => setOverride(hexKey, 'skip')}
          showReset={(snap.hexLevelManual || hasUsageOverrides) && snap.rawHex !== null}
          onReset={() => { setOverride(hexKey, null); for (const u of snap.usages) setOverride(`usage:${u.id}`, null) }}
        />

        {isPickerOpen && snap.rawHex !== null && (
          <TokenPicker
            rawHex={snap.rawHex}
            currentTokenName={snap.hexLevelTokenName}
            tokens={colorTokens.map((t) => ({ name: t.name, swatchColor: t.value, secondary: t.value, distanceFn: (h) => colorDistance(h, t.value) }))}
            onPick={(tokenName) => { setOverride(hexKey, tokenName); setPickerForKey(null) }}
            onClose={() => setPickerForKey(null)}
          />
        )}
      </div>

      {expanded && snap.rawHex !== null && (
        <ul className="ml-6 mt-1 mb-1.5 pl-3 border-l border-ash/15 flex flex-col gap-1">
          {snap.usages.map((u) => (
            <ColorUsageSubrow key={u.id} usage={u} rawHex={snap.rawHex!} pickerForKey={pickerForKey} setPickerForKey={setPickerForKey} colorTokens={colorTokens} setOverride={setOverride} />
          ))}
        </ul>
      )}
    </li>
  )
}

function ColorUsageSubrow({ usage, rawHex, pickerForKey, setPickerForKey, colorTokens, setOverride }: {
  usage: ColorUsage
  rawHex: string
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  colorTokens: readonly (SystemTokenEntry & { value: string })[]
  setOverride: (key: string, value: TokenOverrideValue | null) => void
}) {
  const usageKey = `usage:${usage.id}`
  const isPickerOpen = pickerForKey === usageKey
  const isSkipped = usage.manualPerUsage && !usage.accepted
  return (
    <li className="relative flex items-center gap-2 text-[10px] font-mono">
      <span className="text-ash/40 w-24 shrink-0 truncate" title={`${usage.selector} { ${usage.property} }`}>{formatPropLabel(usage.property, usage.matchIndex)}</span>
      <span className="text-ash/50 shrink-0">{rawHex}</span>
      <span className="text-ash/30 shrink-0">-&gt;</span>

      {usage.tokenName === null ? (
        <span className="text-red-400/80 flex-1 truncate">-</span>
      ) : (
        <button
          type="button"
          onClick={() => setPickerForKey(isPickerOpen ? null : usageKey)}
          className="flex items-center gap-1.5 flex-1 min-w-0 hover:bg-ash/5 rounded px-1 -mx-1 py-0.5 transition-colors"
        >
          <span className="inline-block w-3 h-3 rounded border border-ash/20 shrink-0" style={{ backgroundColor: usage.tokenHex ?? 'transparent' }} />
          <span className={`flex-1 truncate text-left ${
            isSkipped ? 'text-ash/30 line-through'
            : usage.manualPerUsage ? 'text-amber-300'
            : usage.manualPerHex ? 'text-amber-300/70'
            : usage.accepted ? 'text-bone/80'
            : 'text-amber-400/80'
          }`}>
            {usage.tokenName}{!usage.manualPerUsage && usage.manualPerHex && <span className="text-ash/30 ml-1">(hex)</span>}
          </span>
          <span className="text-ash/40">dE {usage.distance.toFixed(1)}</span>
        </button>
      )}

      <RowActions
        showSkip={!isSkipped}
        onSkip={() => setOverride(usageKey, 'skip')}
        showReset={usage.manualPerUsage}
        onReset={() => setOverride(usageKey, null)}
        small
      />

      {isPickerOpen && (
        <TokenPicker
          rawHex={rawHex}
          currentTokenName={usage.tokenName}
          tokens={colorTokens.map((t) => ({ name: t.name, swatchColor: t.value, secondary: t.value, distanceFn: (h) => colorDistance(h, t.value) }))}
          onPick={(tokenName) => { setOverride(usageKey, tokenName); setPickerForKey(null) }}
          onClose={() => setPickerForKey(null)}
        />
      )}
    </li>
  )
}

// ===== Numeric =====

interface NumericListProps extends CommonRowProps {
  snaps: readonly NumericSnap[]
  systemTokens: readonly SystemTokenEntry[]
}

function NumericList({ snaps, expandedKeys, onToggleExpand, pickerForKey, setPickerForKey, systemTokens, setOverride }: NumericListProps) {
  if (snaps.length === 0) return <div className="text-ash/40 text-[11px]">No spacing / size / shape / border values detected.</div>
  return (
    <ul className="flex flex-col gap-1">
      {snaps.map((s) => (
        <NumericRow
          key={`${s.category}:${s.px}`}
          snap={s}
          expanded={expandedKeys.has(`num:${s.category}:${s.px}`)}
          onToggleExpand={() => onToggleExpand(`num:${s.category}:${s.px}`)}
          pickerForKey={pickerForKey}
          setPickerForKey={setPickerForKey}
          systemTokens={systemTokens}
          setOverride={setOverride}
        />
      ))}
    </ul>
  )
}

function NumericRow({ snap, expanded, onToggleExpand, pickerForKey, setPickerForKey, systemTokens, setOverride }: {
  snap: NumericSnap
  expanded: boolean
  onToggleExpand: () => void
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  systemTokens: readonly SystemTokenEntry[]
  setOverride: (key: string, value: TokenOverrideValue | null) => void
}) {
  const valueKey = `value:${snap.category}:${snap.px}`
  const isPickerOpen = pickerForKey === valueKey
  const isSkipped = snap.valueLevelManual && !snap.valueLevelAccepted
  const hasUsageOverrides = snap.usages.some((u) => u.manualPerUsage)
  const candidates = useMemo(
    () => systemTokens.filter((t) => t.type === 'number' && typeof t.value === 'number' && t.collection === snap.category) as (SystemTokenEntry & { value: number })[],
    [systemTokens, snap.category],
  )

  return (
    <li className="flex flex-col">
      <div className="relative flex items-center gap-2 text-[11px] font-mono py-0.5">
        <span className="text-ash/40 w-16 shrink-0 uppercase tracking-wider text-[9px]">{snap.category}</span>
        <span className="text-ash/70 w-14 shrink-0">{snap.px}px</span>
        <span className="text-ash/30 shrink-0">-&gt;</span>

        {snap.valueLevelTokenName === null ? (
          <span className="text-red-400/80 flex-1 truncate">no token</span>
        ) : (
          <button
            type="button"
            onClick={() => setPickerForKey(isPickerOpen ? null : valueKey)}
            className="flex items-center gap-2 flex-1 min-w-0 hover:bg-ash/5 rounded px-1 -mx-1 py-0.5 transition-colors"
          >
            <span className={`flex-1 truncate text-left ${
              isSkipped ? 'text-ash/30 line-through'
              : snap.valueLevelManual ? 'text-amber-300'
              : snap.valueLevelAccepted ? 'text-bone'
              : 'text-amber-400/80'
            }`}>
              {snap.valueLevelTokenName} <span className="text-ash/40 ml-2">({snap.valueLevelTokenValue}px)</span>
            </span>
            <span className={`text-[10px] ${snap.valueLevelAccepted ? 'text-ash/50' : 'text-amber-400/60'}`}>dpx {snap.valueLevelDistance.toFixed(1)}</span>
          </button>
        )}

        <ExpandButton expanded={expanded} occurrences={snap.occurrences} onToggle={onToggleExpand} />
        <RowActions
          showSkip={!isSkipped}
          onSkip={() => setOverride(valueKey, 'skip')}
          showReset={snap.valueLevelManual || hasUsageOverrides}
          onReset={() => { setOverride(valueKey, null); for (const u of snap.usages) setOverride(`usage:${u.id}`, null) }}
        />

        {isPickerOpen && (
          <TokenPicker
            rawHex={`${snap.px}px`}
            currentTokenName={snap.valueLevelTokenName}
            tokens={candidates.map((t) => ({ name: t.name, swatchColor: null, secondary: `${t.value}px`, distanceFn: () => Math.abs(snap.px - t.value) }))}
            onPick={(tokenName) => { setOverride(valueKey, tokenName); setPickerForKey(null) }}
            onClose={() => setPickerForKey(null)}
          />
        )}
      </div>

      {expanded && (
        <ul className="ml-6 mt-1 mb-1.5 pl-3 border-l border-ash/15 flex flex-col gap-1">
          {snap.usages.map((u) => (
            <NumericUsageSubrow key={u.id} usage={u} candidates={candidates} pickerForKey={pickerForKey} setPickerForKey={setPickerForKey} setOverride={setOverride} />
          ))}
        </ul>
      )}
    </li>
  )
}

function NumericUsageSubrow({ usage, candidates, pickerForKey, setPickerForKey, setOverride }: {
  usage: NumericUsage
  candidates: readonly (SystemTokenEntry & { value: number })[]
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  setOverride: (key: string, value: TokenOverrideValue | null) => void
}) {
  const usageKey = `usage:${usage.id}`
  const isPickerOpen = pickerForKey === usageKey
  const isSkipped = usage.manualPerUsage && !usage.accepted
  return (
    <li className="relative flex items-center gap-2 text-[10px] font-mono">
      <span className="text-ash/40 w-24 shrink-0 truncate" title={`${usage.selector} { ${usage.property} }`}>{formatPropLabel(usage.property, usage.matchIndex)}</span>
      <span className="text-ash/30 shrink-0">-&gt;</span>
      {usage.tokenName === null ? (
        <span className="text-red-400/80 flex-1 truncate">-</span>
      ) : (
        <button
          type="button"
          onClick={() => setPickerForKey(isPickerOpen ? null : usageKey)}
          className="flex items-center gap-1.5 flex-1 min-w-0 hover:bg-ash/5 rounded px-1 -mx-1 py-0.5 transition-colors"
        >
          <span className={`flex-1 truncate text-left ${
            isSkipped ? 'text-ash/30 line-through'
            : usage.manualPerUsage ? 'text-amber-300'
            : usage.manualPerValue ? 'text-amber-300/70'
            : usage.accepted ? 'text-bone/80'
            : 'text-amber-400/80'
          }`}>
            {usage.tokenName} <span className="text-ash/40 ml-1">({usage.tokenValue}px)</span>
            {!usage.manualPerUsage && usage.manualPerValue && <span className="text-ash/30 ml-1">(val)</span>}
          </span>
          <span className="text-ash/40">dpx {usage.distance.toFixed(1)}</span>
        </button>
      )}
      <RowActions small showSkip={!isSkipped} onSkip={() => setOverride(usageKey, 'skip')} showReset={usage.manualPerUsage} onReset={() => setOverride(usageKey, null)} />
      {isPickerOpen && (
        <TokenPicker
          rawHex={`${usage.tokenValue}px`}
          currentTokenName={usage.tokenName}
          tokens={candidates.map((t) => ({ name: t.name, swatchColor: null, secondary: `${t.value}px`, distanceFn: () => Math.abs((usage.tokenValue ?? 0) - t.value) }))}
          onPick={(tokenName) => { setOverride(usageKey, tokenName); setPickerForKey(null) }}
          onClose={() => setPickerForKey(null)}
        />
      )}
    </li>
  )
}


// ===== Shared row primitives =====

function ExpandButton({ expanded, occurrences, onToggle }: { expanded: boolean; occurrences: number; onToggle: () => void }) {
  if (occurrences <= 1) {
    return <span className="text-[10px] w-10 text-right shrink-0 text-ash/40 px-1">x{occurrences}</span>
  }
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`text-[10px] w-10 text-right shrink-0 px-1 rounded transition-colors ${
        expanded ? 'bg-ash/10 text-bone' : 'text-ash/40 hover:text-bone hover:bg-ash/5'
      }`}
    >x{occurrences}{expanded ? ' v' : ' >'}</button>
  )
}

function RowActions({ showSkip, onSkip, showReset, onReset, small = false }: {
  showSkip: boolean
  onSkip: () => void
  showReset: boolean
  onReset: () => void
  small?: boolean
}) {
  const sz = small ? 'w-4 h-4 text-[9px]' : 'w-5 h-5'
  return (
    <div className="flex items-center gap-0.5 shrink-0">
      {showSkip && (
        <button type="button" onClick={onSkip} className={`${sz} grid place-items-center text-ash/40 hover:text-red-400 transition-colors`}>x</button>
      )}
      {showReset && (
        <button type="button" onClick={onReset} className={`${small ? 'text-[9px]' : 'text-[10px]'} uppercase tracking-wider text-ash/40 hover:text-bone px-1`}>reset</button>
      )}
    </div>
  )
}

function formatPropLabel(property: string, matchIndex: number): string {
  if (matchIndex === 0) return property
  return `${property} #${matchIndex + 1}`
}

function colorDistance(rawHex: string, tokenHex: string): number {
  const a = hexToLab(rawHex)
  const b = hexToLab(tokenHex)
  if (a === null || b === null) return Infinity
  return deltaE(a, b)
}

// ===== Generic token picker popover =====

interface PickerTokenItem {
  name: string
  swatchColor: string | null
  secondary: string
  distanceFn: (rawHex: string) => number
}

interface TokenPickerProps {
  rawHex: string
  currentTokenName: string | null
  tokens: readonly PickerTokenItem[]
  onPick: (tokenName: string) => void
  onClose: () => void
}

function TokenPicker({ rawHex, currentTokenName, tokens, onPick, onClose }: TokenPickerProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current !== null && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  // Preserve manifest order (primary-50..900, secondary-*, accent-*) instead of sorting by
  // distance so the picker stays predictable. Distance is still shown per row for context.
  const ranked = useMemo(
    () => tokens.map((t) => ({ token: t, distance: t.distanceFn(rawHex) })),
    [rawHex, tokens],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length === 0) return ranked
    return ranked.filter(({ token }) => token.name.toLowerCase().includes(q) || token.secondary.toLowerCase().includes(q))
  }, [query, ranked])

  return (
    <div
      ref={ref}
      className="absolute z-50 top-full mt-1 right-0 w-72 max-h-72 overflow-hidden flex flex-col bg-obsidian border border-ash/30 rounded-default shadow-2xl"
    >
      <div className="px-2 py-1.5 border-b border-ash/20 flex items-center gap-2">
        <span className="text-[10px] font-mono text-ash/60">raw {rawHex}</span>
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="filter tokens..."
        autoFocus
        className="px-2 py-1.5 bg-transparent border-b border-ash/20 text-[11px] font-mono text-bone placeholder:text-ash/30 focus:outline-none"
      />
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-2 py-3 text-[11px] text-ash/40">no match</div>
        ) : (
          filtered.map(({ token, distance }) => (
            <button
              key={token.name}
              type="button"
              onClick={() => onPick(token.name)}
              className={`w-full flex items-center gap-2 px-2 py-1 text-[11px] font-mono text-left hover:bg-ash/10 ${
                token.name === currentTokenName ? 'bg-ash/5' : ''
              }`}
            >
              {token.swatchColor !== null && (
                <span className="inline-block w-4 h-4 rounded border border-ash/20 shrink-0" style={{ backgroundColor: token.swatchColor }} />
              )}
              <span className="flex-1 truncate text-bone">{token.name}</span>
              <span className="text-ash/40">{token.secondary}</span>
              {distance !== Infinity && distance > 0 && (
                <span className={`text-[10px] tabular-nums ${distance <= 10 ? 'text-emerald-400/70' : distance <= 30 ? 'text-amber-400/60' : 'text-ash/40'}`}>d {distance.toFixed(1)}</span>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  )
}

// ===== Text Styles =====

interface TextStyleListProps {
  snaps: readonly TextSnap[]
  expandedKeys: Set<string>
  onToggleExpand: (key: string) => void
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  textStyles: readonly TextStyleEntry[]
  overrides: Readonly<Record<string, string>>
  setOverride: (key: string, styleId: string | null) => void
}

function formatTextSignature(snap: TextSnap): string {
  const parts: string[] = []
  if (snap.signature.fontFamily) parts.push(snap.signature.fontFamily.replace(/['"]/g, ''))
  if (snap.signature.fontSize) parts.push(snap.signature.fontSize)
  if (snap.signature.fontWeight) parts.push(`w${snap.signature.fontWeight}`)
  if (snap.signature.lineHeight) parts.push(`lh${snap.signature.lineHeight}`)
  if (snap.signature.letterSpacing) parts.push(`ls${snap.signature.letterSpacing}`)
  return parts.length === 0 ? '(no font props)' : parts.join(' / ')
}

function ElevationList({ snaps, tokens, overrides, setOverride, propertyOverrides, setPropertyOverride, pickerForKey, setPickerForKey, expandedKeys, onToggleExpand }: {
  snaps: readonly ElevationSnap[]
  tokens: DiscoveredElevationTokens | null
  overrides: Readonly<Record<string, string>>
  setOverride: (key: string, presetKey: string | null) => void
  propertyOverrides: Readonly<Record<string, string>>
  setPropertyOverride: (key: string, variableId: string | null) => void
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  expandedKeys: Set<string>
  onToggleExpand: (key: string) => void
}) {
  if (snaps.length === 0) {
    return <div className="text-ash/40 text-[11px]">No box-shadow rules detected.</div>
  }
  const presetsAvailable = tokens !== null && tokens.presets.length > 0
  return (
    <div className="flex flex-col gap-2">
      {tokens === null ? (
        <div className="text-ash/40 text-[10px]">Discovering elevation tokens...</div>
      ) : (
        <div className="text-ash/40 text-[10px]">
          Treatment: <span className="text-bone/70">{tokens.treatment}</span>
          {' · '}
          {tokens.presets.length} presets, {tokens.allVariables.length} variables
        </div>
      )}
      <ul className="flex flex-col gap-2">
        {snaps.map((s) => (
          <ElevationRow
            key={s.signatureKey}
            snap={s}
            presets={tokens?.presets ?? []}
            allVariables={tokens?.allVariables ?? []}
            overrides={overrides}
            setOverride={setOverride}
            propertyOverrides={propertyOverrides}
            setPropertyOverride={setPropertyOverride}
            pickerForKey={pickerForKey}
            setPickerForKey={setPickerForKey}
            expanded={expandedKeys.has(`elev:${s.signatureKey}`)}
            onToggleExpand={() => onToggleExpand(`elev:${s.signatureKey}`)}
            disabled={!presetsAvailable}
          />
        ))}
      </ul>
    </div>
  )
}

function ElevationRow({ snap, presets, allVariables, overrides, setOverride, propertyOverrides, setPropertyOverride, pickerForKey, setPickerForKey, expanded, onToggleExpand, disabled }: {
  snap: ElevationSnap
  presets: readonly DiscoveredElevationTokens['presets'][number][]
  allVariables: readonly DiscoveredElevationVariable[]
  overrides: Readonly<Record<string, string>>
  setOverride: (key: string, presetKey: string | null) => void
  propertyOverrides: Readonly<Record<string, string>>
  setPropertyOverride: (key: string, variableId: string | null) => void
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  expanded: boolean
  onToggleExpand: () => void
  disabled: boolean
}) {
  const bulkKey = `sig:${snap.signatureKey}`
  const isPickerOpen = pickerForKey === bulkKey
  const bulkPickedKey = overrides[bulkKey]
  const layerCount = snap.signature.layers.length
  const SLOTS: { leaf: string; type: 'FLOAT' | 'COLOR'; label: string }[] = [
    { leaf: 'offset-x', type: 'FLOAT', label: 'offset-x' },
    { leaf: 'offset-y', type: 'FLOAT', label: 'offset-y' },
    { leaf: 'blur', type: 'FLOAT', label: 'blur' },
    { leaf: 'spread', type: 'FLOAT', label: 'spread' },
    { leaf: 'color', type: 'COLOR', label: 'color' },
  ]
  return (
    <li className="flex flex-col">
      <div className="relative flex items-center gap-2 text-[11px] font-mono py-0.5">
        <span className="text-ash/70 flex-1 truncate" title={formatElevationSignature(snap.signature)}>
          {formatElevationSignature(snap.signature)}
        </span>
        <span className="text-ash/30 shrink-0">-&gt;</span>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setPickerForKey(isPickerOpen ? null : bulkKey)}
          className="flex items-center gap-2 w-72 min-w-0 hover:bg-ash/5 rounded px-1 -mx-1 py-0.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className={`flex-1 truncate text-left ${bulkPickedKey ? 'text-amber-300' : 'text-ash/40'}`}>
            {bulkPickedKey ?? (disabled ? '(no elevation tokens in DS)' : '(no elevation token assigned)')}
          </span>
        </button>
        <button
          type="button"
          onClick={onToggleExpand}
          className="text-[10px] uppercase tracking-wider text-ash/50 hover:text-bone px-1"
          title={expanded ? 'collapse per-property' : 'expand per-property'}
        >
          x{layerCount} {expanded ? 'v' : '>'}
        </button>
        {bulkPickedKey !== undefined && (
          <button
            type="button"
            onClick={() => setOverride(bulkKey, null)}
            className="text-[10px] uppercase tracking-wider text-ash/50 hover:text-bone"
            title="Reset preset"
          >
            reset
          </button>
        )}
        {isPickerOpen && (
          <ElevationPresetPicker
            presets={presets}
            currentKey={bulkPickedKey ?? null}
            onPick={(k) => { setOverride(bulkKey, k); setPickerForKey(null) }}
            onClose={() => setPickerForKey(null)}
          />
        )}
      </div>

      {expanded && (
        <div className="ml-6 mt-1 mb-1.5 pl-3 border-l border-ash/15 flex flex-col gap-1">
          {Array.from({ length: layerCount }).map((_, layerIdx) => (
            <div key={layerIdx} className="flex flex-col gap-0.5">
              <div className="text-[10px] uppercase tracking-wider text-ash/40">layer-{layerIdx}</div>
              {SLOTS.map((slot) => {
                const slotKey = `sig:${snap.signatureKey}:layer-${layerIdx}:${slot.leaf}`
                const isOpen = pickerForKey === slotKey
                const pickedVarId = propertyOverrides[slotKey]
                const pickedVar = pickedVarId ? allVariables.find((v) => v.id === pickedVarId) : undefined
                return (
                  <div key={slot.leaf} className="relative flex items-center gap-2 text-[10px] font-mono">
                    <span className="text-ash/40 w-16 shrink-0">{slot.label}</span>
                    <span className="text-ash/30 shrink-0">-&gt;</span>
                    <button
                      type="button"
                      onClick={() => setPickerForKey(isOpen ? null : slotKey)}
                      className="flex items-center gap-1.5 min-w-0 flex-1 hover:bg-ash/5 rounded px-1 -mx-1 py-0.5 transition-colors"
                    >
                      <span className={`flex-1 truncate text-left ${pickedVar ? 'text-amber-300' : 'text-ash/40'}`}>
                        {pickedVar?.path ?? '(inherit)'}
                      </span>
                    </button>
                    {pickedVarId !== undefined && (
                      <button
                        type="button"
                        onClick={() => setPropertyOverride(slotKey, null)}
                        className="text-[10px] uppercase tracking-wider text-ash/50 hover:text-bone"
                        title="Reset"
                      >
                        reset
                      </button>
                    )}
                    {isOpen && (
                      <ElevationVariablePicker
                        allVariables={allVariables}
                        slotType={slot.type}
                        currentId={pickedVarId ?? null}
                        onPick={(varId) => { setPropertyOverride(slotKey, varId); setPickerForKey(null) }}
                        onClose={() => setPickerForKey(null)}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </li>
  )
}

function ElevationVariablePicker({ allVariables, slotType, currentId, onPick, onClose }: {
  allVariables: readonly DiscoveredElevationVariable[]
  slotType: 'FLOAT' | 'COLOR'
  currentId: string | null
  onPick: (variableId: string) => void
  onClose: () => void
}) {
  const [filter, setFilter] = useState('')
  const filtered = useMemo(() => {
    const f = filter.toLowerCase().trim()
    const pool = allVariables.filter((v) => v.resolvedType === slotType)
    if (f === '') return pool
    return pool.filter((v) => v.path.toLowerCase().includes(f))
  }, [filter, allVariables, slotType])
  return (
    <div className="absolute top-full mt-1 right-0 w-96 bg-obsidian border border-ash/30 rounded shadow-xl z-50 flex flex-col max-h-[280px]">
      <div className="flex items-center justify-between p-1.5 border-b border-ash/15">
        <input
          autoFocus
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={`Filter ${slotType} vars...`}
          className="flex-1 px-2 py-1 bg-transparent text-[11px] font-mono text-bone placeholder:text-ash/30 focus:outline-none"
        />
        <button type="button" onClick={onClose} className="px-2 text-ash/50 hover:text-bone text-[11px]">x</button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-2 py-3 text-[11px] text-ash/40">no match</div>
        ) : (
          filtered.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onPick(v.id)}
              className={`w-full flex items-center px-2 py-1 text-[11px] font-mono text-left hover:bg-ash/10 ${
                v.id === currentId ? 'bg-ash/5 text-bone' : 'text-bone/70'
              }`}
            >
              <span className="flex-1 truncate">{v.path}</span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}

function ElevationPresetPicker({ presets, currentKey, onPick, onClose }: {
  presets: readonly DiscoveredElevationTokens['presets'][number][]
  currentKey: string | null
  onPick: (presetKey: string) => void
  onClose: () => void
}) {
  const [filter, setFilter] = useState('')
  const filtered = useMemo(() => {
    const f = filter.toLowerCase().trim()
    if (f === '') return presets
    return presets.filter((p) => p.presetKey.toLowerCase().includes(f))
  }, [filter, presets])
  return (
    <div className="absolute top-full mt-1 right-0 w-96 bg-obsidian border border-ash/30 rounded shadow-xl z-50 flex flex-col max-h-[320px]">
      <div className="flex items-center justify-between p-1.5 border-b border-ash/15">
        <input
          autoFocus
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter presets..."
          className="flex-1 px-2 py-1 bg-transparent text-[11px] font-mono text-bone placeholder:text-ash/30 focus:outline-none"
        />
        <button type="button" onClick={onClose} className="px-2 text-ash/50 hover:text-bone text-[11px]">x</button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-2 py-3 text-[11px] text-ash/40">no match</div>
        ) : (
          filtered.map((p) => (
            <button
              key={p.presetKey}
              type="button"
              onClick={() => onPick(p.presetKey)}
              className={`w-full flex items-center justify-between px-2 py-1 text-[11px] font-mono text-left hover:bg-ash/10 ${
                p.presetKey === currentKey ? 'bg-ash/5 text-bone' : 'text-bone/70'
              }`}
            >
              <span className="flex-1 truncate">{p.presetKey}</span>
              <span className="text-ash/40 text-[10px] ml-2 shrink-0">{p.variables.length} vars</span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}

function TextStyleList(props: TextStyleListProps) {
  const { snaps } = props
  if (snaps.length === 0) {
    return <div className="text-ash/40 text-[11px]">No text-related CSS rules detected.</div>
  }
  return (
    <ul className="flex flex-col gap-2">
      {snaps.map((s) => (
        <TextStyleRow
          key={s.signatureKey}
          snap={s}
          expanded={props.expandedKeys.has(`text:${s.signatureKey}`)}
          onToggleExpand={() => props.onToggleExpand(`text:${s.signatureKey}`)}
          pickerForKey={props.pickerForKey}
          setPickerForKey={props.setPickerForKey}
          textStyles={props.textStyles}
          overrides={props.overrides}
          setOverride={props.setOverride}
        />
      ))}
    </ul>
  )
}

function TextStyleRow({ snap, expanded, onToggleExpand, pickerForKey, setPickerForKey, textStyles, overrides, setOverride }: {
  snap: TextSnap
  expanded: boolean
  onToggleExpand: () => void
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  textStyles: readonly TextStyleEntry[]
  overrides: Readonly<Record<string, string>>
  setOverride: (key: string, styleId: string | null) => void
}) {
  const bulkKey = `sig:${snap.signatureKey}`
  const isPickerOpen = pickerForKey === bulkKey
  const bulkStyleId = overrides[bulkKey]
  const bulkStyle = bulkStyleId ? textStyles.find((t) => t.id === bulkStyleId) : undefined
  const hasUsageOverrides = snap.usages.some((u) => overrides[`tusage:${u.usageKey}`] !== undefined)

  return (
    <li className="flex flex-col">
      <div className="relative flex items-center gap-2 text-[11px] font-mono py-0.5">
        <span className="text-ash/70 w-44 shrink-0 truncate" title={formatTextSignature(snap)}>{formatTextSignature(snap)}</span>
        <span className="text-ash/30 shrink-0">-&gt;</span>

        <button
          type="button"
          onClick={() => setPickerForKey(isPickerOpen ? null : bulkKey)}
          className="flex items-center gap-2 flex-1 min-w-0 hover:bg-ash/5 rounded px-1 -mx-1 py-0.5 transition-colors"
        >
          <span className={`flex-1 truncate text-left ${bulkStyle ? 'text-amber-300' : 'text-ash/40'}`}>
            {bulkStyle?.name ?? '(no text style assigned)'}
          </span>
        </button>

        <ExpandButton expanded={expanded} occurrences={snap.occurrences} onToggle={onToggleExpand} />
        <RowActions
          showSkip={false}
          onSkip={() => undefined}
          showReset={bulkStyleId !== undefined || hasUsageOverrides}
          onReset={() => { setOverride(bulkKey, null); for (const u of snap.usages) setOverride(`tusage:${u.usageKey}`, null) }}
        />

        {isPickerOpen && (
          <TextStylePicker
            textStyles={textStyles}
            currentId={bulkStyleId ?? null}
            onPick={(id) => { setOverride(bulkKey, id); setPickerForKey(null) }}
            onClose={() => setPickerForKey(null)}
          />
        )}
      </div>

      {expanded && (
        <ul className="ml-6 mt-1 mb-1.5 pl-3 border-l border-ash/15 flex flex-col gap-1">
          {snap.usages.map((u) => (
            <TextStyleUsageSubrow
              key={u.usageKey}
              usage={u}
              pickerForKey={pickerForKey}
              setPickerForKey={setPickerForKey}
              textStyles={textStyles}
              overrides={overrides}
              setOverride={setOverride}
              bulkStyleId={bulkStyleId ?? null}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function TextStyleUsageSubrow({ usage, pickerForKey, setPickerForKey, textStyles, overrides, setOverride, bulkStyleId }: {
  usage: TextUsage
  pickerForKey: string | null
  setPickerForKey: (k: string | null) => void
  textStyles: readonly TextStyleEntry[]
  overrides: Readonly<Record<string, string>>
  setOverride: (key: string, styleId: string | null) => void
  bulkStyleId: string | null
}) {
  const usageKey = `tusage:${usage.usageKey}`
  const isPickerOpen = pickerForKey === usageKey
  const perUsageId = overrides[usageKey]
  const effectiveId = perUsageId ?? bulkStyleId
  const effectiveStyle = effectiveId ? textStyles.find((t) => t.id === effectiveId) : undefined
  const isOverridden = perUsageId !== undefined
  return (
    <li className="relative flex items-center gap-2 text-[10px] font-mono">
      <span className="text-ash/40 flex-1 truncate" title={usage.selector}>{usage.selector}</span>
      <span className="text-ash/30 shrink-0">-&gt;</span>
      <button
        type="button"
        onClick={() => setPickerForKey(isPickerOpen ? null : usageKey)}
        className="flex items-center gap-1.5 min-w-0 w-44 hover:bg-ash/5 rounded px-1 -mx-1 py-0.5 transition-colors"
      >
        <span className={`flex-1 truncate text-left ${isOverridden ? 'text-amber-300' : effectiveStyle ? 'text-bone/70' : 'text-ash/40'}`}>
          {effectiveStyle?.name ?? '(inherit)'}
        </span>
      </button>
      <RowActions
        showSkip={false}
        onSkip={() => undefined}
        showReset={isOverridden}
        onReset={() => setOverride(usageKey, null)}
        small
      />
      {isPickerOpen && (
        <TextStylePicker
          textStyles={textStyles}
          currentId={perUsageId ?? null}
          onPick={(id) => { setOverride(usageKey, id); setPickerForKey(null) }}
          onClose={() => setPickerForKey(null)}
        />
      )}
    </li>
  )
}

function TextStylePicker({ textStyles, currentId, onPick, onClose }: {
  textStyles: readonly TextStyleEntry[]
  currentId: string | null
  onPick: (id: string) => void
  onClose: () => void
}) {
  const [filter, setFilter] = useState('')
  const filtered = useMemo(() => {
    const f = filter.toLowerCase().trim()
    if (f === '') return textStyles
    return textStyles.filter((t) => t.name.toLowerCase().includes(f))
  }, [filter, textStyles])
  return (
    <div className="absolute top-full mt-1 left-0 right-0 bg-obsidian border border-ash/30 rounded shadow-xl z-50 flex flex-col max-h-[280px] min-w-[280px]">
      <div className="flex items-center justify-between p-1.5 border-b border-ash/15">
        <input
          autoFocus
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter text styles..."
          className="flex-1 px-2 py-1 bg-transparent text-[11px] font-mono text-bone placeholder:text-ash/30 focus:outline-none"
        />
        <button type="button" onClick={onClose} className="px-2 text-ash/50 hover:text-bone text-[11px]">x</button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-2 py-3 text-[11px] text-ash/40">no match</div>
        ) : (
          filtered.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onPick(t.id)}
              className={`w-full flex items-center px-2 py-1 text-[11px] font-mono text-left hover:bg-ash/10 ${
                t.id === currentId ? 'bg-ash/5 text-bone' : 'text-bone/70'
              }`}
            >
              <span className="flex-1 truncate">{t.name}</span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
