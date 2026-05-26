/**
 * @file Prompt display block for wizard guidance text
 * @module components/ui/PromptBlock
 * @category component
 */

import { useState } from 'react'

interface PromptBlockProps {
  title: string
  description: string
  tool: string
  prompt: string
  ops?: number
  defaultCollapsed?: boolean
}

export function PromptBlock({ title, description, tool, prompt, ops, defaultCollapsed = true }: PromptBlockProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(prompt).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div className="border border-ash/10 rounded-default overflow-hidden">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-ash/5 transition-colors"
      >
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm text-bone font-medium">{title}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-ash/10 text-ash/60">
              {tool}
            </span>
            {ops !== undefined && (
              <span className="text-[10px] text-ash/30">{ops} ops</span>
            )}
          </div>
          <span className="text-xs text-ash/40">{description}</span>
        </div>
        <span className="text-ash/40 text-xs shrink-0 ml-2">{collapsed ? '+' : '-'}</span>
      </button>

      {!collapsed && (
        <div className="border-t border-ash/10">
          <div className="flex items-center justify-end px-3 py-1.5 border-b border-ash/5">
            <button
              onClick={handleCopy}
              className="text-[10px] text-ash/40 hover:text-bone transition-colors font-mono"
            >
              {copied ? 'copied' : 'copy'}
            </button>
          </div>
          <pre className="px-3 py-2.5 text-xs font-mono text-ash/60 leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">
            {prompt}
          </pre>
        </div>
      )}
    </div>
  )
}
