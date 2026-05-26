/**
 * @file React hook for loading Library JSON data at runtime
 * @module data/use-library
 * @category data
 */

import indexData from '@schwarzgewalt/library/Design-Systems-Rules.json'
import designersData from '@schwarzgewalt/library/Designers-Signatures.json'
import type { Library, DesignSystemListItem, DesignSystemIndex, DesignerSignature } from '../types/library'

const dsIndex = indexData as DesignSystemIndex

const designSystemList: DesignSystemListItem[] = Object.entries(dsIndex.systems).map(
  ([id, entry]) => ({ id, name: entry.name, description: entry.description })
)

type DesignersPayload = DesignerSignature[] | { _metadata?: unknown; data?: DesignerSignature[] }

function normalizeDesigners(payload: DesignersPayload): DesignerSignature[] {
  if (Array.isArray(payload)) return payload
  if (payload && Array.isArray(payload.data)) return payload.data
  return []
}

export function useLibrary(): Library {
  return {
    designSystems: designSystemList,
    designers: normalizeDesigners(designersData as DesignersPayload),
  } as Library
}
