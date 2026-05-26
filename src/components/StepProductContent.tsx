/**
 * @file Product Content phase — frame-by-frame streaming stepper for content population
 * @module components/step-product-content
 * @category wizard
 * @depends src/engine/figma/content-bridge.ts
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import type { WizardState, WizardAction } from '../types/wizard'
import type { FigmaApiResponse, FigmaToolCaller, IconLibraryEntry } from '../engine/figma/content-bridge'
import { discoverSectionSlots, applySectionContent, buildDiscoveryScript, fetchIconLibrary } from '../engine/figma/content-bridge'
import { SectionForm } from './content/SectionForm'
import { SectionHeader } from './ui/SectionHeader'

interface StepProductContentProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

export function StepProductContent({ state, dispatch }: StepProductContentProps) {
  const { sectionOrder, currentSectionIndex, bySection } = state.content
  const activeRef = sectionOrder[currentSectionIndex]
  const activeEntry = activeRef ? bySection[activeRef.figmaNodeId] : undefined

  const [busy, setBusy] = useState<'discovering' | 'applying' | null>(null)
  const [bridgeError, setBridgeError] = useState<string | null>(null)
  const [rawDump, setRawDump] = useState<string | null>(null)
  const [iconLibrary, setIconLibrary] = useState<readonly IconLibraryEntry[]>([])
  const [iconLibraryLoading, setIconLibraryLoading] = useState(false)
  const [iconLibraryError, setIconLibraryError] = useState<string | null>(null)
  const iconLibraryFetched = useRef(false)
  const inFlightDiscovery = useRef<Set<string>>(new Set())

  const isLastSection = currentSectionIndex === sectionOrder.length - 1
  const isFirstSection = currentSectionIndex === 0

  // One-time icon library fetch — happens on first mount of phase.
  useEffect(() => {
    if (iconLibraryFetched.current) return
    iconLibraryFetched.current = true
    setIconLibraryLoading(true)
    fetchIconLibrary(callFigmaTool)
      .then((entries) => setIconLibrary(entries))
      .catch((err) => setIconLibraryError(err instanceof Error ? err.message : String(err)))
      .finally(() => setIconLibraryLoading(false))
  }, [])

  // Auto-discover slots when entering a section that has no slot tree yet.
  // Note: busy state intentionally excluded from deps — including it would re-fire the effect on
  // setBusy and the cleanup would set cancelled=true before the in-flight promise resolves.
  useEffect(() => {
    if (!activeRef) return
    if (activeEntry?.slotTree) return
    if (inFlightDiscovery.current.has(activeRef.figmaNodeId)) return

    const targetId = activeRef.figmaNodeId
    inFlightDiscovery.current.add(targetId)
    setBusy('discovering')
    setBridgeError(null)
    discoverSectionSlots(targetId, callFigmaTool)
      .then((tree) => {
        dispatch({ type: 'CONTENT_SLOT_TREE_LOADED', figmaNodeId: targetId, slotTree: tree })
      })
      .catch((err) => {
        setBridgeError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        inFlightDiscovery.current.delete(targetId)
        setBusy(null)
      })
  }, [activeRef, activeEntry?.slotTree, dispatch])

  if (sectionOrder.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <section>
          <SectionHeader>Content</SectionHeader>
          <p className="text-sm text-ash/60">
            Run the Builder first. Once sections are rendered in Figma, return here to populate content.
          </p>
        </section>
      </div>
    )
  }

  if (!activeRef) {
    return (
      <div className="text-sm text-ash/60">No active section.</div>
    )
  }

  const handleApplyAndAdvance = async () => {
    if (!activeEntry?.slotTree) return
    setBusy('applying')
    setBridgeError(null)
    dispatch({ type: 'CONTENT_APPLY_REQUEST', figmaNodeId: activeRef.figmaNodeId })
    try {
      await applySectionContent(activeRef.figmaNodeId, activeEntry.slotTree, activeEntry.values, callFigmaTool)
      dispatch({ type: 'CONTENT_APPLY_SUCCESS', figmaNodeId: activeRef.figmaNodeId })
      if (!isLastSection) {
        dispatch({ type: 'CONTENT_SET_SECTION', index: currentSectionIndex + 1 })
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      dispatch({ type: 'CONTENT_APPLY_ERROR', figmaNodeId: activeRef.figmaNodeId, error: message })
      setBridgeError(message)
    } finally {
      setBusy(null)
    }
  }

  const handlePrev = () => {
    if (isFirstSection) return
    dispatch({ type: 'CONTENT_SET_SECTION', index: currentSectionIndex - 1 })
  }

  const handleInspectRaw = async () => {
    if (!activeRef) return
    setRawDump('loading...')
    try {
      const code = buildDiscoveryScript(activeRef.figmaNodeId)
      const response = await callFigmaTool('use_figma', { code, description: 'Inspect raw discovery snapshot' })
      const raw = response.result
      const snapshot = typeof raw === 'string' ? JSON.parse(raw) : raw
      setRawDump('RAW DISCOVERY SNAPSHOT (passed into classifier):\n' + JSON.stringify(snapshot, null, 2))
    } catch (err) {
      setRawDump('Error: ' + (err instanceof Error ? err.message : String(err)))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionNavigator
        order={sectionOrder}
        currentIndex={currentSectionIndex}
        bySection={bySection}
        onJump={(idx) => dispatch({ type: 'CONTENT_SET_SECTION', index: idx })}
      />

      <section>
        <SectionHeader>{activeRef.templateKey}</SectionHeader>
        <p className="text-xs text-ash/40 -mt-2 mb-4">{activeRef.pageName}</p>

        {busy === 'discovering' && (
          <div className="flex items-center gap-3 text-sm text-ash/60">
            <div className="w-4 h-4 border-2 border-ash/30 border-t-bone rounded-full animate-spin" />
            <span>Reading section from Figma...</span>
          </div>
        )}

        {bridgeError && (
          <div className="px-3 py-2 mb-3 rounded-default border border-red-500/30 bg-red-500/5">
            <span className="text-red-400 text-sm">{bridgeError}</span>
          </div>
        )}

        {activeEntry?.slotTree && (
          <SectionForm
            slotTree={activeEntry.slotTree}
            values={activeEntry.values}
            onChange={(slotId, value) => dispatch({
              type: 'CONTENT_SET_VALUE',
              figmaNodeId: activeRef.figmaNodeId,
              slotId,
              value,
            })}
            iconLibrary={iconLibrary}
            iconLibraryLoading={iconLibraryLoading}
            iconLibraryError={iconLibraryError}
          />
        )}

        {activeEntry?.slotTree && activeEntry.slotTree.slots.length === 0 && (
          <div className="mt-3 flex flex-col gap-2">
            <button
              onClick={handleInspectRaw}
              className="self-start px-3 py-1.5 rounded-default text-xs uppercase tracking-wider border border-ash/20 text-ash/70 hover:border-ash/40 transition-colors"
            >
              Inspect raw structure
            </button>
            {rawDump && (
              <pre className="p-3 rounded-default bg-obsidian border border-ash/15 text-[10px] text-ash/70 overflow-auto max-h-96 whitespace-pre-wrap">
                {rawDump}
              </pre>
            )}
          </div>
        )}

        {isLastSection && activeEntry?.status === 'applied' && (
          <div className="mt-4 px-3 py-2 rounded-default border border-green-500/30 bg-green-500/5">
            <span className="text-green-400 text-sm">All sections updated.</span>
          </div>
        )}
      </section>

      <div className="flex justify-between items-center">
        <button
          onClick={handlePrev}
          disabled={isFirstSection || busy !== null}
          className={`
            px-4 py-2 rounded-default text-sm font-medium uppercase tracking-wider
            transition-colors
            ${isFirstSection || busy !== null
              ? 'border border-ash/10 text-ash/30 cursor-not-allowed'
              : 'border border-ash/20 text-bone hover:border-ash/40'
            }
          `}
        >
          ← Previous
        </button>
        <button
          onClick={handleApplyAndAdvance}
          disabled={!activeEntry?.slotTree || busy !== null}
          className={`
            px-6 py-2.5 rounded-default text-sm font-bold uppercase tracking-wider
            transition-all duration-200
            ${!activeEntry?.slotTree || busy !== null
              ? 'bg-ash/20 text-ash/30 cursor-not-allowed'
              : 'bg-ash text-obsidian hover:opacity-90'
            }
          `}
        >
          {busy === 'applying' ? 'Applying...' : isLastSection ? 'Apply & Finish' : 'Apply & Next →'}
        </button>
      </div>
    </div>
  )
}

function SectionNavigator({
  order,
  currentIndex,
  bySection,
  onJump,
}: {
  order: WizardState['content']['sectionOrder']
  currentIndex: number
  bySection: WizardState['content']['bySection']
  onJump: (index: number) => void
}) {
  const grouped = useMemo(() => {
    const groups: { pageId: string; pageName: string; items: { index: number; templateKey: string; figmaNodeId: string }[] }[] = []
    order.forEach((ref, index) => {
      const last = groups[groups.length - 1]
      if (last && last.pageId === ref.pageId) {
        last.items.push({ index, templateKey: ref.templateKey, figmaNodeId: ref.figmaNodeId })
      } else {
        groups.push({
          pageId: ref.pageId,
          pageName: ref.pageName,
          items: [{ index, templateKey: ref.templateKey, figmaNodeId: ref.figmaNodeId }],
        })
      }
    })
    return groups
  }, [order])

  const currentLabel = `${currentIndex + 1} / ${order.length}`

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="text-xs uppercase tracking-wider text-ash/50">{currentLabel}</span>
      </div>
      <div className="flex flex-col gap-2">
        {grouped.map((group) => (
          <div key={group.pageId} className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-wider text-ash/40">{group.pageName}</span>
            <div className="flex flex-wrap gap-1">
              {group.items.map((item) => {
                const status = bySection[item.figmaNodeId]?.status ?? 'pending'
                const isActive = item.index === currentIndex
                return (
                  <button
                    key={item.figmaNodeId}
                    onClick={() => onJump(item.index)}
                    className={`
                      px-2 py-1 rounded-default text-[10px] uppercase tracking-wider border transition-colors
                      ${isActive ? 'bg-ash text-obsidian border-ash' : 'border-ash/15 text-ash/60 hover:border-ash/40'}
                      ${status === 'applied' ? 'border-green-500/40 text-green-400' : ''}
                      ${status === 'error' ? 'border-red-500/40 text-red-400' : ''}
                    `}
                  >
                    {item.templateKey}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const callFigmaTool: FigmaToolCaller = async (tool, params) => {
  const response = await fetch('/api/figma', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool, params }),
  })
  const payload = await response.json() as FigmaApiResponse
  if (!response.ok || !payload.ok) {
    throw new Error(payload.error ?? `Figma command failed: ${tool}`)
  }
  return payload
}
