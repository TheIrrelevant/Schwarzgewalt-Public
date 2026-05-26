/**
 * @file Collapsible panel with a labeled textarea — used for HTML and CSS paste in Phase 1
 * @module components/custom-component/html-css-collapsible
 * @category component
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change P1 — surfaces parser error inline; status pill in header (valid / invalid / empty)
 */

import { useState } from 'react'

type Status = 'empty' | 'valid' | 'invalid'

interface HtmlCssCollapsibleProps {
  label: string
  placeholder: string
  value: string
  onChange: (next: string) => void
  status: Status
  error: string | null
  defaultOpen?: boolean
}

const STATUS_STYLES: Record<Status, { dot: string; label: string }> = {
  empty: { dot: 'bg-ash/30', label: 'Empty' },
  valid: { dot: 'bg-green-500', label: 'Valid' },
  invalid: { dot: 'bg-red-500', label: 'Invalid' },
}

export function HtmlCssCollapsible({
  label,
  placeholder,
  value,
  onChange,
  status,
  error,
  defaultOpen = true,
}: HtmlCssCollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen)
  const statusStyle = STATUS_STYLES[status]

  return (
    <div className="border border-ash/20 rounded-default overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-4 py-3 bg-ash/5 hover:bg-ash/10 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-bone text-xs font-medium uppercase tracking-wider">
            {label}
          </span>
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
            <span className="text-ash/60 text-[10px] uppercase tracking-wider">
              {statusStyle.label}
            </span>
          </div>
        </div>
        <span className="text-ash/60 text-xs">{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="p-4 space-y-2">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            spellCheck={false}
            className="
              w-full h-64 px-3 py-2 rounded-default
              bg-obsidian text-bone text-sm font-mono
              border border-ash/20 focus:border-ash/60 focus:outline-none
              resize-y
            "
          />
          {status === 'invalid' && error !== null && (
            <p className="text-red-500 text-xs font-mono">{error}</p>
          )}
        </div>
      )}
    </div>
  )
}
