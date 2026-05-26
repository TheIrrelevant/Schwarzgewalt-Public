/**
 * @file Page tabs bar — one-page checkbox + tab strip with rename/add/remove
 * @module components/ui/PageTabs
 * @category component
 * @depends types/product-design
 */

import { useEffect, useRef, useState } from 'react'
import type { ProductPage } from '../../types/product-design'
import { MAX_PAGES } from '../../types/product-design'

interface PageTabsProps {
  readonly isOnePage: boolean
  readonly pages: readonly ProductPage[]
  readonly activePageId: string
  readonly onToggleOnePage: (isOnePage: boolean) => void
  readonly onSelectPage: (id: string) => void
  readonly onAddPage: () => void
  readonly onRemovePage: (id: string) => void
  readonly onRenamePage: (id: string, name: string) => void
}

export function PageTabs({
  isOnePage,
  pages,
  activePageId,
  onToggleOnePage,
  onSelectPage,
  onAddPage,
  onRemovePage,
  onRenamePage,
}: PageTabsProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingId !== null && inputRef.current !== null) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editingId])

  const startEditing = (page: ProductPage) => {
    setEditingId(page.id)
    setEditValue(page.name)
  }

  const commitEdit = () => {
    if (editingId === null) return
    const trimmed = editValue.trim()
    if (trimmed.length > 0) onRenamePage(editingId, trimmed)
    setEditingId(null)
    setEditValue('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditValue('')
  }

  const canRemove = pages.length > 1
  const canAdd = pages.length < MAX_PAGES

  return (
    <div className="flex items-center gap-4 mb-4 pb-3 border-b border-ash/10">
      <label className="flex items-center gap-2 cursor-pointer select-none shrink-0">
        <input
          type="checkbox"
          checked={isOnePage}
          onChange={(e) => onToggleOnePage(e.target.checked)}
          className="w-4 h-4 accent-bone cursor-pointer"
        />
        <span className="text-bone text-sm font-medium">one-page</span>
      </label>

      {!isOnePage && (
        <div className="flex items-center gap-1 flex-wrap">
          {pages.map((page) => {
            const isActive = page.id === activePageId
            const isEditing = editingId === page.id

            return (
              <div
                key={page.id}
                className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-default text-xs font-medium border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-bone text-obsidian border-bone'
                    : 'bg-transparent text-ash/70 border-ash/20 hover:border-ash/40 hover:text-bone'
                }`}
                onClick={() => !isEditing && onSelectPage(page.id)}
                onDoubleClick={() => startEditing(page)}
              >
                {isEditing ? (
                  <input
                    ref={inputRef}
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit()
                      else if (e.key === 'Escape') cancelEdit()
                    }}
                    onClick={(e) => e.stopPropagation()}
                    maxLength={40}
                    className="bg-transparent text-obsidian outline-none border-b border-obsidian/40 px-0.5 min-w-[60px] w-[120px]"
                  />
                ) : (
                  <span>{page.name}</span>
                )}

                {canRemove && !isEditing && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemovePage(page.id)
                    }}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center w-4 h-4 rounded-sm ${
                      isActive
                        ? 'text-obsidian/60 hover:text-obsidian hover:bg-obsidian/10'
                        : 'text-ash/40 hover:text-bone hover:bg-ash/10'
                    }`}
                    aria-label={`Remove ${page.name}`}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
              </div>
            )
          })}

          <button
            type="button"
            onClick={onAddPage}
            disabled={!canAdd}
            title={canAdd ? 'Add page' : `Maximum ${MAX_PAGES} pages`}
            className={`flex items-center justify-center w-7 h-7 rounded-default border text-xs transition-colors ${
              canAdd
                ? 'border-ash/20 text-ash/60 hover:border-ash/40 hover:text-bone cursor-pointer'
                : 'border-ash/10 text-ash/20 cursor-not-allowed'
            }`}
            aria-label="Add page"
          >
            +
          </button>
        </div>
      )}
    </div>
  )
}
