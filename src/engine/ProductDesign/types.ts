/**
 * @file Product Design engine types
 * @module engine/ProductDesign/types
 * @category engine
 */

import type { CallFigmaTool, CallUseFigma } from '../figma/use-figma-runner'

export type { CallFigmaTool, CallUseFigma }

export interface DiscoveryEntry {
  readonly name: string
  readonly id: string
  readonly pageName?: string
}

export interface DiscoveryResult {
  readonly tokens: readonly DiscoveryEntry[]
  readonly textStyles: readonly DiscoveryEntry[]
  readonly icons: readonly DiscoveryEntry[]
  readonly components: readonly DiscoveryEntry[]
}

export type DiscoveryStatus = 'idle' | 'running' | 'done' | 'error'
