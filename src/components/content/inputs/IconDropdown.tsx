/**
 * @file Icon dropdown — click-to-open popover with search + select
 * @module components/content/inputs/icon-dropdown
 * @category component
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import type { IconLibraryEntry } from '../../../engine/figma/content-bridge'

interface IconDropdownProps {
  readonly label: string
  readonly value: string
  readonly options: readonly IconLibraryEntry[]
  readonly loading: boolean
  readonly error: string | null
  readonly onChange: (value: string) => void
}

export function IconDropdown({ label, value, options, loading, error, onChange }: IconDropdownProps) {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (q === '') return options
    return options.filter((o) => o.name.toLowerCase().includes(q))
  }, [filter, options])

  const selectedName = useMemo(() => {
    const match = options.find((o) => o.id === value)
    return match?.name ?? null
  }, [options, value])

  useEffect(() => {
    if (!open) return
    const handleDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setFilter('')
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setFilter('')
      }
    }
    document.addEventListener('mousedown', handleDocClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleDocClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  const handleSelect = (id: string) => {
    onChange(id)
    setOpen(false)
    setFilter('')
  }

  const triggerLabel = loading
    ? 'Loading icons...'
    : error
      ? 'Icon library unavailable'
      : selectedName ?? 'Select an icon'

  return (
    <div className="flex flex-col gap-1.5" ref={containerRef}>
      <span className="text-xs uppercase tracking-wide text-ash/50">{label}</span>
      {error && <span className="text-xs text-red-400">{error}</span>}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            if (loading || error) return
            setOpen((current) => {
              if (current) setFilter('')
              return !current
            })
          }}
          disabled={loading || error !== null}
          className={`
            w-full px-3 py-2.5 rounded-default text-sm text-left
            bg-obsidian text-bone border transition-colors
            ${loading || error ? 'border-ash/10 text-ash/30 cursor-not-allowed' : 'border-ash/20 hover:border-ash/40'}
            flex items-center justify-between
          `}
        >
          <span className={selectedName ? '' : 'text-ash/40'}>{triggerLabel}</span>
          <span className="text-ash/40 text-xs">{open ? '^' : 'v'}</span>
        </button>

        {open && (
          <div className="absolute z-10 left-0 right-0 mt-1 rounded-default border border-ash/20 bg-obsidian shadow-lg overflow-hidden">
            <input
              ref={inputRef}
              type="text"
              placeholder="Search icons..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-obsidian text-bone border-b border-ash/15 placeholder:text-ash/30 focus:outline-none"
            />
            <div className="max-h-56 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-3 py-2 text-xs text-ash/40">No icons found</div>
              ) : (
                filtered.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => handleSelect(o.id)}
                    className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${
                      o.id === value
                        ? 'bg-ash/20 text-bone'
                        : 'text-ash/70 hover:bg-ash/10 hover:text-bone'
                    }`}
                  >
                    {o.name}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
