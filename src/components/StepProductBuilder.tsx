/**
 * @file Product Builder phase — Discovery, Resolve, Execute
 * @module components/step-product-builder
 * @category wizard
 */

import { useMemo, useState } from 'react'
import type { WizardState, WizardAction } from '../types/wizard'
import type { SectionRef } from '../types/content'
import type { DiscoveryResult, DiscoveryStatus } from '../engine/ProductDesign/types'
import { runDiscovery, writeDiscoveryFiles } from '../engine/ProductDesign/discovery'
import { createResolver } from '../engine/ProductDesign/resolver'
import { executeProductDesign, type ExecutorResult, type ExecutorProgress } from '../engine/ProductDesign/executor'
import { getSectionTemplates } from '../data/section-templates'
import { SectionHeader } from './ui/SectionHeader'
import type { FigmaApiResponse } from '../engine/figma/use-figma-runner'

type ExecuteStatus = 'idle' | 'running' | 'done' | 'error'

interface StepProductBuilderProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

export function StepProductBuilder({ state, dispatch }: StepProductBuilderProps) {
  const [discoveryStatus, setDiscoveryStatus] = useState<DiscoveryStatus>('idle')
  const [discoveryResult, setDiscoveryResult] = useState<DiscoveryResult | null>(null)
  const [discoveryError, setDiscoveryError] = useState<string | null>(null)

  const [executeStatus, setExecuteStatus] = useState<ExecuteStatus>('idle')
  const [executeProgress, setExecuteProgress] = useState<ExecutorProgress | null>(null)
  const [executeResult, setExecuteResult] = useState<ExecutorResult | null>(null)
  const [executeError, setExecuteError] = useState<string | null>(null)

  const templates = useMemo(
    () => getSectionTemplates(state.productType ?? '', state.productCategory ?? ''),
    [state.productType, state.productCategory],
  )

  const handleRunDiscovery = async () => {
    setDiscoveryStatus('running')
    setDiscoveryError(null)

    try {
      const result = await runDiscovery(callFigmaTool)
      await writeDiscoveryFiles(result)
      setDiscoveryResult(result)
      setDiscoveryStatus('done')
    } catch (err) {
      setDiscoveryError(err instanceof Error ? err.message : String(err))
      setDiscoveryStatus('error')
    }
  }

  const handleExecute = async () => {
    if (!discoveryResult) return

    setExecuteStatus('running')
    setExecuteError(null)
    setExecuteProgress(null)

    try {
      const resolver = createResolver(discoveryResult)

      const result = await executeProductDesign(
        {
          productName: state.productName,
          productType: state.productType!,
          isOnePage: state.isOnePage,
          pages: state.pages,
          templates,
          resolver,
          callFigmaTool,
        },
        (progress) => setExecuteProgress(progress),
      )

      setExecuteResult(result)
      setExecuteStatus('done')

      const sectionOrder: SectionRef[] = []
      for (const rf of result.rootFrames) {
        for (const sr of rf.stepResults) {
          if (!sr.success || !sr.figmaNodeId) continue
          sectionOrder.push({
            pageId: rf.productPageId,
            pageName: rf.productPageName,
            sectionInstanceId: `${rf.productPageId}:${sr.variantKey}`,
            figmaNodeId: sr.figmaNodeId,
            templateKey: sr.variantKey,
          })
        }
      }
      dispatch({ type: 'CONTENT_INIT_ORDER', order: sectionOrder })
    } catch (err) {
      setExecuteError(err instanceof Error ? err.message : String(err))
      setExecuteStatus('error')
    }
  }

  const tokenCount = discoveryResult ? discoveryResult.tokens.length : 0
  const textStyleCount = discoveryResult ? discoveryResult.textStyles.length : 0
  const iconCount = discoveryResult ? discoveryResult.icons.length : 0
  const componentCount = discoveryResult ? discoveryResult.components.length : 0

  const discoveryDone = discoveryStatus === 'done'

  return (
    <div className="flex flex-col gap-8">
      {/* --- Discovery --- */}
      <section>
        <SectionHeader>1 — Discovery</SectionHeader>
        <p className="text-ash/50 text-sm mb-4">
          Scan the Figma file to collect all variable, text style, icon, and component name-to-ID mappings.
        </p>

        {discoveryStatus === 'idle' && (
          <button
            onClick={handleRunDiscovery}
            className="px-6 py-2.5 rounded-default text-sm font-bold uppercase tracking-wider bg-ash text-obsidian hover:opacity-90 transition-all duration-200"
          >
            Run Discovery
          </button>
        )}

        {discoveryStatus === 'running' && (
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-ash/30 border-t-bone rounded-full animate-spin" />
            <span className="text-bone text-sm">Scanning Figma file...</span>
          </div>
        )}

        {discoveryStatus === 'error' && (
          <div className="flex flex-col gap-3">
            <div className="px-3 py-2 rounded-default border border-red-500/30 bg-red-500/5">
              <span className="text-red-400 text-sm">{discoveryError}</span>
            </div>
            <button
              onClick={handleRunDiscovery}
              className="self-start px-4 py-2 rounded-default text-sm font-medium uppercase tracking-wider border border-ash/20 text-bone hover:border-ash/40 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {discoveryDone && discoveryResult && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-4 gap-2">
              <DiscoveryStat label="Tokens" count={tokenCount} />
              <DiscoveryStat label="Text Styles" count={textStyleCount} />
              <DiscoveryStat label="Icons" count={iconCount} />
              <DiscoveryStat label="Components" count={componentCount} />
            </div>
            <p className="text-ash/40 text-xs">Written to docs/discovery/</p>
          </div>
        )}
      </section>

      {/* --- Execute --- */}
      <section>
        <SectionHeader>2 — Build</SectionHeader>

        {!discoveryDone && (
          <p className="text-ash/30 text-sm">Awaiting discovery.</p>
        )}

        {discoveryDone && executeStatus === 'idle' && (
          <div className="flex flex-col gap-3">
            <p className="text-ash/50 text-sm">
              Create page, {state.pages.length} root frame{state.pages.length > 1 ? 's' : ''}, and execute {state.pages.reduce((sum, p) => sum + p.sections.length, 0)} sections in Figma.
            </p>
            <button
              onClick={handleExecute}
              className="self-start px-6 py-2.5 rounded-default text-sm font-bold uppercase tracking-wider bg-ash text-obsidian hover:opacity-90 transition-all duration-200"
            >
              Build Product
            </button>
          </div>
        )}

        {executeStatus === 'running' && executeProgress && (
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-ash/30 border-t-bone rounded-full animate-spin" />
            <span className="text-bone text-sm">
              {executeProgress.phase === 'page' && 'Creating page...'}
              {executeProgress.phase === 'frame' && (
                executeProgress.pageTotal !== undefined && executeProgress.pageTotal > 1
                  ? `Creating root frame for ${executeProgress.label} (${executeProgress.pageIndex}/${executeProgress.pageTotal})...`
                  : 'Creating root frame...'
              )}
              {executeProgress.phase === 'execute' && (
                executeProgress.pageTotal !== undefined && executeProgress.pageTotal > 1
                  ? `[Page ${executeProgress.pageIndex}/${executeProgress.pageTotal}] Executing ${executeProgress.label} (${executeProgress.current}/${executeProgress.total})...`
                  : `Executing ${executeProgress.label} (${executeProgress.current}/${executeProgress.total})...`
              )}
            </span>
          </div>
        )}

        {executeStatus === 'error' && (
          <div className="flex flex-col gap-3">
            <div className="px-3 py-2 rounded-default border border-red-500/30 bg-red-500/5">
              <span className="text-red-400 text-sm">{executeError}</span>
            </div>
            <button
              onClick={handleExecute}
              className="self-start px-4 py-2 rounded-default text-sm font-medium uppercase tracking-wider border border-ash/20 text-bone hover:border-ash/40 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {executeStatus === 'done' && executeResult && (
          <div className="flex flex-col gap-3">
            <div className="px-3 py-2 rounded-default border border-ash/15">
              <span className="text-bone text-sm font-medium block">{executeResult.figmaPageName}</span>
              <span className="text-ash/40 text-xs">{executeResult.rootFrames.length} root frame{executeResult.rootFrames.length > 1 ? 's' : ''}</span>
            </div>
            <div className="flex flex-col gap-3">
              {executeResult.rootFrames.map((rf) => (
                <div key={rf.rootFrameId} className="flex flex-col gap-1">
                  <span className="text-bone text-xs font-medium uppercase tracking-wider">{rf.rootFrameName}</span>
                  {rf.stepResults.map((sr, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm pl-3">
                      <span className={sr.success ? 'text-green-400' : 'text-red-400'}>
                        {sr.success ? 'OK' : 'FAIL'}
                      </span>
                      <span className="text-bone">{sr.variantKey}</span>
                      {sr.error && <span className="text-red-400/60 text-xs ml-auto">{sr.error}</span>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

function DiscoveryStat({ label, count }: { label: string; count: number }) {
  return (
    <div className="px-3 py-3 rounded-default border border-ash/15 text-center">
      <span className="text-bone text-lg font-bold block">{count}</span>
      <span className="text-ash/50 text-xs uppercase tracking-wider">{label}</span>
    </div>
  )
}

async function callFigmaTool(tool: string, params?: Record<string, unknown>): Promise<FigmaApiResponse> {
  const response = await fetch('/api/figma', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool, params }),
  })

  const payload = await response.json() as FigmaApiResponse
  if (!response.ok || payload.ok !== true) {
    throw new Error(payload.error ?? `Figma command failed: ${tool}`)
  }

  return payload
}
