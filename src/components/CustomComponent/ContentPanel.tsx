/**
 * @file Phase 3 (Content) panel -- Build (Walker) only. Single deterministic build path.
 * @module components/custom-component/content-panel
 * @category component
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 5.b -- replace per-selector TextStyleAssignment plumbing with a single
 *              applyToAllTextStyleKey passed to the emitter. The figma post-pass binds that
 *              key to every created TEXT node.
 */

import { useCallback, useMemo, useRef, useState } from 'react'
import type { WizardState, WizardAction } from '../../types/wizard'
import { SectionHeader } from '../ui/SectionHeader'
import { buildAliasMap, extractFigmaObjects } from '../../engine/CustomComponent'
import { PreviewIframe } from './PreviewIframe'
import { captureWalkerSnapshot } from '../../engine/CustomComponent/phase3-content/capture-walker-snapshot'
import { snapTextInCss } from '../../engine/CustomComponent/phase3-content/snap-text'
import { snapElevationInCss } from '../../engine/CustomComponent/phase3-content/snap-elevation'
import {
  emitFigmaPayload,
  emitFigmaComponentSet,
} from '../../engine/CustomComponent/phase3-content/figma-emitter'

interface ContentPanelProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

function deriveComponentName(productName: string, html: string): string {
  const trimmed = productName.trim()
  if (trimmed.length > 0) return trimmed
  const matchId = /<\w+[^>]*\sid=["']([^"']+)["']/.exec(html)
  if (matchId !== null) return matchId[1]
  const matchClass = /<\w+[^>]*\sclass=["']([^"' ]+)/.exec(html)
  if (matchClass !== null) return matchClass[1]
  return 'CustomComponent'
}

export function ContentPanel({ state }: ContentPanelProps) {
  const cc = state.customComponent
  const { html, css, systemTokens, tokenOverrides, textStyleOverrides, textStyles, elevationTokens, elevationOverrides, elevationPropertyOverrides } = cc
  const hasInput = html.trim().length > 0 && css.trim().length > 0

  const walkerIframeRef = useRef<HTMLIFrameElement>(null)
  const [walkerStatus, setWalkerStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle')
  const [walkerError, setWalkerError] = useState<string | null>(null)
  const [walkerResult, setWalkerResult] = useState<{
    rootId: string | null
    aliasCount: number
    nodeCount: number
    variantCount: number
    states: readonly string[]
  } | null>(null)

  const componentName = useMemo(
    () => deriveComponentName(state.productName, html),
    [state.productName, html],
  )

  const aliasMap = useMemo(() => {
    if (systemTokens.length === 0 || css.trim().length === 0) {
      return { aliases: [], adaptedCss: css }
    }
    return buildAliasMap({ componentName, css, systemTokens, tokenOverrides, html })
  }, [componentName, css, html, systemTokens, tokenOverrides])

  const walkerActiveCss = aliasMap.adaptedCss
  const figmaObjects = useMemo(() => extractFigmaObjects(walkerActiveCss), [walkerActiveCss])

  const runFigmaScript = useCallback(async <T,>(code: string, stageLabel: string): Promise<T> => {
    const res = await fetch('/api/figma', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ tool: 'use_figma', params: { code, skillNames: 'figma-use' } }),
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`${stageLabel} HTTP ${res.status} ${text}`)
    }
    const raw = (await res.json()) as { ok?: boolean; result?: unknown; error?: string }
    if (raw.ok === false) throw new Error(raw.error ?? `${stageLabel} bridge error`)
    const inner = (raw as { result?: { result?: unknown } }).result?.result ?? raw.result
    const parsed = (typeof inner === 'string' ? JSON.parse(inner) : inner) as T & { error?: string }
    if (parsed.error !== undefined) throw new Error(`${stageLabel}: ${parsed.error}`)
    return parsed
  }, [])

  const onWalkerBuild = useCallback(async () => {
    if (!hasInput) return
    setWalkerStatus('running')
    setWalkerError(null)
    setWalkerResult(null)
    try {
      const iframe = walkerIframeRef.current
      if (iframe === null) {
        throw new Error('walker iframe not mounted')
      }
      // Drop the implicit Base variant when explicit state variants exist -- the user only
      // wants the explicit ones (e.g. Radio1..Radio5), not an extra "Base" duplicate.
      const explicitVariants = figmaObjects.filter((obj) => obj.stateKey !== null)
      const effective = explicitVariants.length > 0 ? explicitVariants : figmaObjects
      const stateSpecs = effective.map((obj) => ({
        stateKey: obj.stateKey,
        overrideCss: obj.overrideCss,
      }))
      // Resolve a single text style to apply to every created TEXT node. Prefer the first
      // non-empty override: bulk per-signature first, then per-usage. We forward BOTH the
      // local style id (S:<key>,) and the published key (<key>) so the post-pass can bind
      // by id directly for local styles and fall back to importStyleByKeyAsync only when
      // the id is rejected (i.e. style lives in a different file's published library).
      const textSnaps = snapTextInCss(css)
      let applyToAllTextStyleId: string | null = null
      let applyToAllTextStyleKey: string | null = null
      const resolveTarget = (pickedId: string): void => {
        applyToAllTextStyleId = pickedId
        const entry = textStyles.find((t) => t.id === pickedId)
        const k = (entry as { key?: string } | undefined)?.key
        applyToAllTextStyleKey = k && k.length > 0 ? k : null
      }
      for (const snap of textSnaps) {
        const bulkPickedId = textStyleOverrides[`sig:${snap.signatureKey}`]
        if (typeof bulkPickedId === 'string' && bulkPickedId.length > 0) {
          resolveTarget(bulkPickedId)
          break
        }
        for (const usage of snap.usages) {
          const perUsageId = textStyleOverrides[`tusage:${usage.usageKey}`]
          if (typeof perUsageId === 'string' && perUsageId.length > 0) {
            resolveTarget(perUsageId)
            break
          }
        }
        if (applyToAllTextStyleId !== null) break
      }
      // Resolve elevation preset bindings per shadow signature. For each snap, pick the bulk
      // override (sig:KEY) first, then any per-usage override (eusage:KEY). The emitter
      // matches each created node's effects signature against this map and rebinds via the
      // preset's sub-variables. allVariables is forwarded so the emitter can look up the
      // VariableID for each (path, leaf) it needs to bind. Per-sub-property overrides
      // (slot-level variable picks) merge in alongside, keyed by signatureKey + layer/prop.
      const elevationSnaps = snapElevationInCss(css)
      const elevationBindings: { signatureKey: string; presetKey: string | null; propertyOverrides: Readonly<Record<string, string>> }[] = []
      for (const snap of elevationSnaps) {
        const bulk = elevationOverrides[`sig:${snap.signatureKey}`]
        let picked: string | null = typeof bulk === 'string' && bulk.length > 0 ? bulk : null
        if (picked === null) {
          for (const usage of snap.usages) {
            const perUsage = elevationOverrides[`eusage:${usage.usageKey}`]
            if (typeof perUsage === 'string' && perUsage.length > 0) { picked = perUsage; break }
          }
        }
        // Collect per-(layer,prop) variable overrides for this snap. Key shape produced by
        // BuilderPanel: `sig:<sigKey>:layer-<N>:<prop>` or `eusage:<usageKey>:layer-<N>:<prop>`.
        const propOverrides: Record<string, string> = {}
        const sigPrefix = `sig:${snap.signatureKey}:`
        const usagePrefixes = snap.usages.map((u) => `eusage:${u.usageKey}:`)
        for (const k of Object.keys(elevationPropertyOverrides)) {
          let slot: string | null = null
          if (k.startsWith(sigPrefix)) slot = k.slice(sigPrefix.length)
          else {
            for (const up of usagePrefixes) {
              if (k.startsWith(up)) { slot = k.slice(up.length); break }
            }
          }
          if (slot !== null) propOverrides[slot] = elevationPropertyOverrides[k]
        }
        if (picked !== null || Object.keys(propOverrides).length > 0) {
          elevationBindings.push({ signatureKey: snap.signatureKey, presetKey: picked, propertyOverrides: propOverrides })
        }
      }
      const capture = await captureWalkerSnapshot({
        iframe,
        componentName,
        states: stateSpecs,
        timeoutMs: 5000,
      })
      if (capture.states.length === 0) {
        throw new Error('walker returned no states')
      }
      ;(window as unknown as { __lastWalkerCapture: unknown }).__lastWalkerCapture = capture

      const isMultiState = capture.states.length > 1
      let payload: string
      let aliasCount: number
      let nodeCount: number
      let variantCount: number
      if (isMultiState) {
        const aliasesByState: Record<string, typeof aliasMap.aliases> = {}
        for (const variant of capture.states) {
          const modeName = variant.stateKey ?? 'Base'
          aliasesByState[modeName] = aliasMap.aliases
        }
        const emission = emitFigmaComponentSet({
          componentName,
          capture,
          aliasesByState,
          systemTokens,
          applyToAllTextStyleId,
          applyToAllTextStyleKey,
          elevationBindings,
          elevationPresets: elevationTokens?.presets ?? [],
        })
        payload = emission.payload
        aliasCount = emission.aliasCount
        nodeCount = emission.nodeCount
        variantCount = emission.variantCount
      } else {
        const baseState = capture.states[0]
        const emission = emitFigmaPayload({
          componentName,
          walkerRoot: baseState.root,
          aliases: aliasMap.aliases,
          systemTokens,
          applyToAllTextStyleId,
          applyToAllTextStyleKey,
          elevationBindings,
          elevationPresets: elevationTokens?.presets ?? [],
        })
        payload = emission.payload
        aliasCount = emission.aliasCount
        nodeCount = emission.nodeCount
        variantCount = 1
      }

      const figmaResult = await runFigmaScript<{
        rootId?: string
        textStyleApplied?: number
        textStyleErrors?: readonly { nodeId: string; message: string }[]
      }>(payload, 'walker-build')
      setWalkerResult({
        rootId: figmaResult.rootId ?? null,
        aliasCount,
        nodeCount,
        variantCount,
        states: capture.states.map((s) => s.stateKey ?? 'Base'),
      })
      setWalkerStatus('done')
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      setWalkerStatus('error')
      setWalkerError(message)
    }
  }, [hasInput, componentName, aliasMap, systemTokens, figmaObjects, runFigmaScript, textStyleOverrides, css, textStyles, elevationOverrides, elevationPropertyOverrides, elevationTokens])

  const canWalkerBuild = hasInput && walkerStatus !== 'running'

  return (
    <div className="flex flex-col gap-4 max-w-2xl">
      <SectionHeader>Build in Figma</SectionHeader>

      {/* Off-screen walker-enabled iframe -- must be laid out (display:none zeroes
          getBoundingClientRect()), so we position it off-canvas instead. */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-100000px',
          top: 0,
          width: '1280px',
          height: '800px',
          pointerEvents: 'none',
        }}
      >
        <PreviewIframe
          ref={walkerIframeRef}
          html={html}
          css={walkerActiveCss}
          injectWalker
        />
      </div>

      <div className="border border-ash/20 rounded-default p-6 flex flex-col gap-4 text-bone">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className="uppercase tracking-wider text-ash/60">Deterministic walker</span>
          {walkerStatus === 'done' && walkerResult !== null && (
            <span className="text-emerald-400/80">
              {walkerResult.variantCount > 1
                ? `${walkerResult.variantCount} variants / ${walkerResult.nodeCount} nodes / ${walkerResult.aliasCount} aliases`
                : `${walkerResult.nodeCount} nodes / ${walkerResult.aliasCount} aliases`}
            </span>
          )}
        </div>

        {figmaObjects.length > 1 && walkerStatus !== 'done' && (
          <div className="text-ash/40 text-[11px] font-mono">
            States detected: {figmaObjects.map((o) => o.stateKey ?? 'Base').join(', ')}
          </div>
        )}

        {walkerError !== null && (
          <div className="text-red-400 text-xs font-mono break-words">{walkerError}</div>
        )}

        {walkerStatus === 'done' && walkerResult?.rootId !== null && walkerResult !== null && (
          <div className="text-ash/40 text-[11px] font-mono">
            rootId: {walkerResult.rootId} ({walkerResult.states.join(', ')})
          </div>
        )}

        <button
          type="button"
          disabled={!canWalkerBuild}
          onClick={onWalkerBuild}
          className={`px-6 py-2.5 rounded-default text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
            canWalkerBuild ? 'bg-bone/90 text-obsidian hover:opacity-90' : 'bg-ash/20 text-ash/30 cursor-not-allowed'
          }`}
        >
          {walkerStatus === 'running' ? 'Building...' : 'Build in Figma'}
        </button>
      </div>
    </div>
  )
}
