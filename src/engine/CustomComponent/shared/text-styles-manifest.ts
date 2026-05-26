/**
 * @file Load Figma text styles from the discovery manifest (docs/discovery/text-styles.json)
 * @module engine/custom-component/shared/text-styles-manifest
 * @category engine
 * @last-updated 2026-05-12T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change reuse shared TextStyleManifestEntry type from manifest-types.ts
 */

import textStylesJson from '../../../../docs/discovery/text-styles.json'
import type { TextStyleManifestEntry } from './manifest-types'

export type TextStyleEntry = TextStyleManifestEntry

export function loadTextStylesFromManifest(): readonly TextStyleManifestEntry[] {
  const raw = textStylesJson as readonly { name: string; id: string }[]
  return raw.map((s) => ({ id: s.id, name: s.name }))
}
