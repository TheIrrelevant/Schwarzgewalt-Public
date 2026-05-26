/**
 * @file Phase 1 (Details) inner panel for custom-component productType — HTML + CSS paste
 * @module components/custom-component/details-panel
 * @category component
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change P1 — wires parser validation into HtmlCssCollapsible status pills
 */

import { useMemo } from 'react'
import type { WizardState, WizardAction } from '../../types/wizard'
import { SectionHeader } from '../ui/SectionHeader'
import { HtmlCssCollapsible } from './HtmlCssCollapsible'
import { parseHtml, parseCss } from '../../engine/CustomComponent'

interface DetailsPanelProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

export function DetailsPanel({ state, dispatch }: DetailsPanelProps) {
  const html = state.customComponent.html
  const css = state.customComponent.css

  const htmlResult = useMemo(() => (html.trim().length === 0 ? null : parseHtml(html)), [html])
  const cssResult = useMemo(() => (css.trim().length === 0 ? null : parseCss(css)), [css])

  const htmlStatus = htmlResult === null ? 'empty' : htmlResult.ok ? 'valid' : 'invalid'
  const cssStatus = cssResult === null ? 'empty' : cssResult.ok ? 'valid' : 'invalid'

  const htmlError = htmlResult !== null && !htmlResult.ok ? htmlResult.error : null
  const cssError = cssResult !== null && !cssResult.ok ? cssResult.error : null

  return (
    <div className="space-y-6 max-w-4xl">
      <SectionHeader>Paste Source Code</SectionHeader>

      <HtmlCssCollapsible
        label="HTML"
        placeholder="<div class='your-component'>...</div>"
        value={html}
        onChange={(next) => dispatch({ type: 'SET_CUSTOM_COMPONENT_HTML', html: next })}
        status={htmlStatus}
        error={htmlError}
      />

      <HtmlCssCollapsible
        label="CSS"
        placeholder=".your-component { ... }"
        value={css}
        onChange={(next) => dispatch({ type: 'SET_CUSTOM_COMPONENT_CSS', css: next })}
        status={cssStatus}
        error={cssError}
      />
    </div>
  )
}
