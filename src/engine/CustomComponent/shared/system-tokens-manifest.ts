/**
 * @file Load system tokens from the locally-generated DTCG manifest (docs/tokens/variables.json)
 * @module engine/custom-component/shared/system-tokens-manifest
 * @category engine
 * @last-updated 2026-05-12T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change rewrite — emits SystemTokenManifestEntry (shared/manifest-types) instead of the deleted SystemTokenEntry
 */

import variablesJson from '../../../../docs/tokens/variables.json'
import type { SystemTokenManifestEntry } from './manifest-types'

export type SystemTokenEntry = SystemTokenManifestEntry

interface ManifestEntry {
  $type: 'color' | 'number' | 'string' | 'shadow'
  $value: string | number | Record<string, unknown>
  $extensions?: {
    schwarzgewalt?: {
      category?: string
    }
  }
}

function normalizeHex(value: string): string {
  return value.trim().toLowerCase()
}

export function loadSystemTokensFromManifest(): readonly SystemTokenManifestEntry[] {
  const entries: SystemTokenManifestEntry[] = []
  for (const [name, raw] of Object.entries(variablesJson as Record<string, ManifestEntry>)) {
    const category = raw.$extensions?.schwarzgewalt?.category ?? null

    if (raw.$type === 'color') {
      if (typeof raw.$value !== 'string') continue
      entries.push({ id: name, name, type: 'color', value: normalizeHex(raw.$value), collection: category })
      continue
    }

    if (raw.$type === 'number') {
      if (typeof raw.$value !== 'number') continue
      entries.push({ id: name, name, type: 'number', value: raw.$value, collection: category })
      continue
    }

    if (raw.$type === 'string') {
      if (typeof raw.$value !== 'string') continue
      entries.push({ id: name, name, type: 'string', value: raw.$value, collection: category })
      continue
    }

    // Skip shadow / unknown $type — handled separately later (effect tokens).
  }
  return entries
}
