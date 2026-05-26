/**
 * @file Lazy runtime fetch of Figma component sets, with cache + manual refresh
 * @module components/use-component-sets
 * @category hook
 * @depends engine/Style/Treatment/component-discovery
 */

import { useCallback, useRef, useState } from 'react'
import { discoverComponentSets } from '../engine/Style/Treatment/component-discovery'
import type { ComponentSetInfo } from '../engine/Style/Treatment/component-discovery'
import type { CallFigmaTool } from '../engine/Style/Treatment/types'

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error'

export interface UseComponentSetsResult {
  readonly componentSets: readonly ComponentSetInfo[]
  readonly status: FetchStatus
  readonly error: string | null
  readonly fetch: () => Promise<void>
  readonly refresh: () => Promise<void>
}

export function useComponentSets(callFigmaTool: CallFigmaTool): UseComponentSetsResult {
  const [componentSets, setComponentSets] = useState<readonly ComponentSetInfo[]>([])
  const [status, setStatus] = useState<FetchStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const inFlightRef = useRef<Promise<void> | null>(null)

  const run = useCallback(async (): Promise<void> => {
    setStatus('loading')
    setError(null)
    try {
      const sets = await discoverComponentSets(callFigmaTool)
      setComponentSets(sets)
      setStatus(sets.length === 0 ? 'error' : 'success')
      if (sets.length === 0) setError('No component sets found in the document.')
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }, [callFigmaTool])

  const fetch = useCallback(async (): Promise<void> => {
    if (status === 'success' || status === 'loading') {
      if (inFlightRef.current) await inFlightRef.current
      return
    }
    const p = run()
    inFlightRef.current = p
    try { await p } finally { inFlightRef.current = null }
  }, [run, status])

  const refresh = useCallback(async (): Promise<void> => {
    const p = run()
    inFlightRef.current = p
    try { await p } finally { inFlightRef.current = null }
  }, [run])

  return { componentSets, status, error, fetch, refresh }
}
