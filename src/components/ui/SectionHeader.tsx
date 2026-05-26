/**
 * @file Section header with title and optional description
 * @module components/ui/SectionHeader
 * @category component
 */

import type { ReactNode } from 'react'

interface SectionHeaderProps {
  children: ReactNode
}

export function SectionHeader({ children }: SectionHeaderProps) {
  return (
    <h3 className="text-ash/60 text-xs font-medium uppercase tracking-wider mb-3 pb-1 border-b border-ash/10">
      {children}
    </h3>
  )
}
