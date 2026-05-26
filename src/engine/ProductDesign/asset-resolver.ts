/**
 * @file Product Design asset resolver — maps semantic names to discovered Figma asset IDs
 * @module engine/ProductDesign/asset-resolver
 * @category engine
 * @depends engine/ProductDesign/types
 */

import type { DiscoveryEntry, DiscoveryResult } from './types'

export type ProductDesignAssetType = 'token' | 'textStyle' | 'icon' | 'component'

export interface ProductDesignResolvedAsset {
  readonly name: string
  readonly id: string
  readonly type: ProductDesignAssetType
}

export interface ProductDesignUnresolvedAsset {
  readonly name: string
  readonly type: ProductDesignAssetType
}

export interface ProductDesignResolveResult {
  readonly resolved: readonly ProductDesignResolvedAsset[]
  readonly unresolved: readonly ProductDesignUnresolvedAsset[]
}

export interface ProductDesignResolver {
  resolveToken(name: string): string | null
  resolveTextStyle(name: string): string | null
  resolveIcon(name: string): string | null
  resolveComponent(name: string): string | null
  resolve(name: string, type: ProductDesignAssetType): string | null
  resolveAll(refs: readonly { name: string; type: ProductDesignAssetType }[]): ProductDesignResolveResult
  hasName(name: string, type: ProductDesignAssetType): boolean
  getEntryCount(): Record<ProductDesignAssetType, number>
  toRuntimeMaps(): ProductDesignRuntimeMaps
}

export interface ProductDesignRuntimeMaps {
  readonly tokens: Record<string, string>
  readonly textStyles: Record<string, string>
  readonly icons: Record<string, string>
  readonly components: Record<string, string>
}

function buildLookup(entries: readonly DiscoveryEntry[]): Map<string, string> {
  const map = new Map<string, string>()
  for (const entry of entries) {
    map.set(entry.name, entry.id)
  }
  return map
}

function toRecord(map: Map<string, string>): Record<string, string> {
  return Object.fromEntries(map.entries())
}

export function createProductDesignResolver(discovery: DiscoveryResult): ProductDesignResolver {
  const lookups: Record<ProductDesignAssetType, Map<string, string>> = {
    token: buildLookup(discovery.tokens),
    textStyle: buildLookup(discovery.textStyles),
    icon: buildLookup(discovery.icons),
    component: buildLookup(discovery.components),
  }

  function resolve(name: string, type: ProductDesignAssetType): string | null {
    return lookups[type].get(name) ?? null
  }

  function resolveAll(refs: readonly { name: string; type: ProductDesignAssetType }[]): ProductDesignResolveResult {
    const resolved: ProductDesignResolvedAsset[] = []
    const unresolved: ProductDesignUnresolvedAsset[] = []

    for (const ref of refs) {
      const id = resolve(ref.name, ref.type)
      if (id !== null) {
        resolved.push({ name: ref.name, id, type: ref.type })
      } else {
        unresolved.push({ name: ref.name, type: ref.type })
      }
    }

    return { resolved, unresolved }
  }

  function hasName(name: string, type: ProductDesignAssetType): boolean {
    return lookups[type].has(name)
  }

  function getEntryCount(): Record<ProductDesignAssetType, number> {
    return {
      token: lookups.token.size,
      textStyle: lookups.textStyle.size,
      icon: lookups.icon.size,
      component: lookups.component.size,
    }
  }

  function toRuntimeMaps(): ProductDesignRuntimeMaps {
    return {
      tokens: toRecord(lookups.token),
      textStyles: toRecord(lookups.textStyle),
      icons: toRecord(lookups.icon),
      components: toRecord(lookups.component),
    }
  }

  return {
    resolveToken: (name) => resolve(name, 'token'),
    resolveTextStyle: (name) => resolve(name, 'textStyle'),
    resolveIcon: (name) => resolve(name, 'icon'),
    resolveComponent: (name) => resolve(name, 'component'),
    resolve,
    resolveAll,
    hasName,
    getEntryCount,
    toRuntimeMaps,
  }
}
