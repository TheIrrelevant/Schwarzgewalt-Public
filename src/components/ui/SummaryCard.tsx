/**
 * @file Summary card component for displaying labeled information
 * @module components/ui/SummaryCard
 * @category component
 */

import type { ReactNode } from 'react'

interface SummaryCardProps {
  label: string
  children: ReactNode
}

export function SummaryCard({ label, children }: SummaryCardProps) {
  return (
    <div className="border border-ash/10 rounded-default px-3 py-2.5">
      <span className="text-xs text-ash/60 font-medium uppercase tracking-wider block mb-2">
        {label}
      </span>
      <div className="text-sm text-bone">{children}</div>
    </div>
  )
}
