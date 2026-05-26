/**
 * @file Product Details phase — skill auto-composer + manual section picker
 * @module components/step-product-details
 * @category wizard
 * @depends @schwarzgewalt/library/Skills/Product Design/_shared/skill-bundle
 */

import { useMemo, useState, useCallback } from 'react'
import type { WizardState, WizardAction } from '../types/wizard'
import type { ProductSection } from '../types/product-design'
import { getSectionTemplates } from '../data/section-templates'
import { SectionHeader } from './ui/SectionHeader'
import { SectionPreviewStack } from './ui/SectionPreview'
import { PageTabs } from './ui/PageTabs'
import {
  hasSubskill,
  resolveSnapshot,
  type SkillResolution,
} from '@schwarzgewalt/library/Skills/Product Design/_shared/skill-bundle'
import type { ExecutorSnapshot } from '@schwarzgewalt/library/Skills/Product Design/_shared/executor'

interface StepProductDetailsProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

type Mode = 'auto' | 'manual'

export function StepProductDetails({ state, dispatch }: StepProductDetailsProps) {
  const productType = state.productType ?? ''
  const productCategory = state.productCategory ?? ''
  const skillAvailable = useMemo(
    () => productType !== '' && productCategory !== '' && hasSubskill(productType, productCategory),
    [productType, productCategory],
  )

  const [mode, setMode] = useState<Mode>(skillAvailable ? 'auto' : 'manual')
  const [seedSalt, setSeedSalt] = useState(0)

  const activePage = useMemo(
    () => state.pages.find((p) => p.id === state.activePageId) ?? state.pages[0],
    [state.pages, state.activePageId],
  )

  const snapshot = useMemo<ExecutorSnapshot | null>(() => {
    if (!skillAvailable) return null
    return {
      productType,
      productCategory,
      productName: state.productName,
    }
  }, [skillAvailable, productType, productCategory, state.productName])

  const resolution = useMemo<SkillResolution | null>(() => {
    if (snapshot === null) return null
    const seed = `${snapshot.productName}:${snapshot.productCategory}:${seedSalt}`
    return resolveSnapshot(snapshot, { seed })
  }, [snapshot, seedSalt])

  const handleReroll = useCallback(() => {
    setSeedSalt((s) => s + 1)
  }, [])

  const previewSections = useMemo(() => {
    if (mode === 'auto' && resolution !== null) {
      return resolution.resolved
        .filter((r) => !r.skipped && r.variantKey !== null)
        .map((r) => ({ sectionKey: r.role, variantKey: r.variantKey! }))
    }
    return activePage.sections
  }, [mode, resolution, activePage.sections])

  const handleApplyResolution = useCallback(() => {
    if (resolution === null) return
    const sections: readonly ProductSection[] = resolution.resolved
      .filter((r) => !r.skipped && r.variantKey !== null)
      .map((r) => ({ sectionKey: r.role, variantKey: r.variantKey! }))
    dispatch({ type: 'SET_PAGE_SECTIONS', id: activePage.id, sections })
  }, [resolution, activePage.id, dispatch])

  return (
    <div className="flex gap-8 h-full">
      <div className="flex-1 min-w-0">
        <PageTabs
          isOnePage={state.isOnePage}
          pages={state.pages}
          activePageId={state.activePageId}
          onToggleOnePage={(isOnePage) => dispatch({ type: 'TOGGLE_ONE_PAGE', isOnePage })}
          onSelectPage={(id) => dispatch({ type: 'SET_ACTIVE_PAGE', id })}
          onAddPage={() => dispatch({ type: 'ADD_PAGE' })}
          onRemovePage={(id) => dispatch({ type: 'REMOVE_PAGE', id })}
          onRenamePage={(id, name) => dispatch({ type: 'RENAME_PAGE', id, name })}
        />

        <ModeToggle mode={mode} onChange={setMode} skillAvailable={skillAvailable} />

        {mode === 'auto' && resolution !== null && (
          <SkillAutoPanel
            resolution={resolution}
            onReroll={handleReroll}
            onApply={handleApplyResolution}
          />
        )}

        {mode === 'auto' && resolution === null && (
          <div className="mt-4 p-4 rounded-default border border-ash/20 text-ash/60 text-sm">
            No skill manifest found for {productType}/{productCategory}. Switch to Manual mode to pick sections by hand.
          </div>
        )}

        {mode === 'manual' && (
          <ManualSectionPicker state={state} dispatch={dispatch} activePageId={activePage.id} />
        )}
      </div>

      <div className="w-64 shrink-0">
        <SectionHeader>Preview</SectionHeader>
        {previewSections.length > 0 ? (
          <SectionPreviewStack sections={previewSections} />
        ) : (
          <div className="flex items-center justify-center h-32 rounded-default border border-ash/10">
            <span className="text-ash/20 text-xs uppercase tracking-wider">No sections</span>
          </div>
        )}
      </div>
    </div>
  )
}

interface ModeToggleProps {
  mode: Mode
  onChange: (mode: Mode) => void
  skillAvailable: boolean
}

function ModeToggle({ mode, onChange, skillAvailable }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-2 mb-4 mt-2">
      <button
        type="button"
        onClick={() => onChange('auto')}
        disabled={!skillAvailable}
        className={`px-3 py-1.5 rounded-default text-xs uppercase tracking-wider transition-colors ${
          mode === 'auto' && skillAvailable
            ? 'bg-bone text-obsidian'
            : 'bg-obsidian text-ash/60 border border-ash/20 hover:border-ash/40 disabled:opacity-30 disabled:cursor-not-allowed'
        }`}
      >
        Skill Auto
      </button>
      <button
        type="button"
        onClick={() => onChange('manual')}
        className={`px-3 py-1.5 rounded-default text-xs uppercase tracking-wider transition-colors ${
          mode === 'manual'
            ? 'bg-bone text-obsidian'
            : 'bg-obsidian text-ash/60 border border-ash/20 hover:border-ash/40'
        }`}
      >
        Manual
      </button>
      {!skillAvailable && (
        <span className="text-ash/40 text-xs ml-2">No skill for this category yet</span>
      )}
    </div>
  )
}

interface SkillAutoPanelProps {
  resolution: SkillResolution
  onReroll: () => void
  onApply: () => void
}

function SkillAutoPanel({ resolution, onReroll, onApply }: SkillAutoPanelProps) {
  const failures = resolution.resolved.filter((r) => !r.skipped && r.variantKey === null)
  return (
    <section>
      <div className="flex items-center justify-between mb-2">
        <SectionHeader>Skill — {resolution.subskill.name}</SectionHeader>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onReroll}
            className="px-3 py-1.5 rounded-default text-xs uppercase tracking-wider bg-obsidian text-ash/80 border border-ash/20 hover:border-ash/40 transition-colors"
          >
            Re-roll
          </button>
          <button
            type="button"
            onClick={onApply}
            disabled={failures.length > 0}
            className="px-3 py-1.5 rounded-default text-xs uppercase tracking-wider bg-bone text-obsidian disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Apply to page
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        {resolution.resolved.map((r) => (
          <div
            key={r.role}
            className={`flex items-center gap-3 px-3 py-2 rounded-default border text-sm ${
              r.skipped
                ? 'border-ash/10 text-ash/30'
                : r.variantKey !== null
                  ? 'border-ash/20 text-bone'
                  : 'border-red-500/40 text-red-400'
            }`}
          >
            <span className="w-32 shrink-0 text-xs uppercase tracking-wider">{r.role}</span>
            <span className="w-24 shrink-0 text-ash/40 text-xs">{r.category}</span>
            <span className="flex-1 truncate">
              {r.skipped
                ? `skipped — ${r.skipReason ?? ''}`
                : r.variantKey !== null
                  ? `${r.variantKey} (1 of ${r.poolSize})`
                  : `unresolved — ${r.skipReason ?? ''}`}
            </span>
          </div>
        ))}
      </div>

      {failures.length > 0 && (
        <p className="mt-3 text-xs text-red-400">
          {failures.length} role(s) could not be resolved. Adjust filters or re-roll.
        </p>
      )}
    </section>
  )
}

interface ManualSectionPickerProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
  activePageId: string
}

function ManualSectionPicker({ state, dispatch, activePageId }: ManualSectionPickerProps) {
  const templates = useMemo(
    () => getSectionTemplates(state.productType ?? '', state.productCategory ?? ''),
    [state.productType, state.productCategory],
  )

  const activePage = useMemo(
    () => state.pages.find((p) => p.id === activePageId) ?? state.pages[0],
    [state.pages, activePageId],
  )

  const sectionMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const section of activePage.sections) {
      map.set(section.sectionKey, section.variantKey)
    }
    return map
  }, [activePage.sections])

  const handleVariantChange = (sectionKey: string, variantKey: string) => {
    const existing = activePage.sections.filter((s) => s.sectionKey !== sectionKey)
    const next: readonly ProductSection[] = variantKey === ''
      ? existing
      : [...existing, { sectionKey, variantKey }]

    const ordered = templates
      .filter((t) => next.some((s) => s.sectionKey === t.key))
      .map((t) => next.find((s) => s.sectionKey === t.key)!)

    dispatch({ type: 'SET_PAGE_SECTIONS', id: activePage.id, sections: ordered })
  }

  return (
    <section>
      <SectionHeader>Sections</SectionHeader>
      <div className="flex flex-col gap-2">
        {templates.map((tmpl) => {
          const selectedVariant = sectionMap.get(tmpl.key) ?? ''
          return (
            <div key={tmpl.key} className="flex items-center gap-3">
              <span className="text-bone text-sm font-medium w-36 shrink-0">{tmpl.label}</span>
              <select
                value={selectedVariant}
                onChange={(e) => handleVariantChange(tmpl.key, e.target.value)}
                className="flex-1 px-3 py-2 rounded-default text-sm bg-obsidian text-bone border border-ash/20 focus:border-ash/60 focus:outline-none transition-colors appearance-none cursor-pointer"
              >
                <option value="">— skip —</option>
                {tmpl.variants.map((v) => (
                  <option key={v.key} value={v.key}>{v.key}</option>
                ))}
              </select>
            </div>
          )
        })}
      </div>
    </section>
  )
}
