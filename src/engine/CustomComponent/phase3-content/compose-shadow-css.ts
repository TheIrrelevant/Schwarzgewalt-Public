/**
 * @file Compose a CSS `box-shadow` value from a discovered elevation preset
 * @module engine/custom-component/phase3-content/compose-shadow-css
 * @category engine
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 -- multi-layer preset -> CSS box-shadow string for live preview
 * @depends discover-elevation-tokens.ts
 */

import type { DiscoveredElevationPreset, DiscoveredElevationVariable } from './discover-elevation-tokens'

/**
 * Property-level overrides shaped for the composer. Keyed by `layer-<N>:<prop>` so the
 * composer can short-circuit each slot with the user's variable choice and skip the preset
 * value entirely for that slot.
 */
export type PropertyOverrideMap = Readonly<Record<string, DiscoveredElevationVariable>>

type PerLayer = {
  offsetX: number | null
  offsetY: number | null
  blur: number | null
  spread: number | null
  color: { r: number; g: number; b: number; a: number } | null
}

const LEAF_TO_FIELD: Record<string, keyof PerLayer> = {
  'offset-x': 'offsetX',
  'offset-y': 'offsetY',
  'blur': 'blur',
  'spread': 'spread',
  'color': 'color',
}

function emptyLayer(): PerLayer {
  return { offsetX: null, offsetY: null, blur: null, spread: null, color: null }
}

/**
 * Strip the preset prefix from a variable path. Returns the tail after `<presetKey>/`. When the
 * variable doesn't sit under the preset (defensive), returns the full path.
 */
function tailAfterPreset(presetKey: string, varPath: string): string {
  const prefix = `${presetKey}/`
  return varPath.startsWith(prefix) ? varPath.slice(prefix.length) : varPath
}

/**
 * Group preset variables by layer index. Multi-layer presets use `layer-N/<prop>`. Flat presets
 * (e.g. `elevation/N/<prop>`) collapse to layer 0.
 */
function bucketByLayer(preset: DiscoveredElevationPreset): Map<number, PerLayer> {
  const byLayer = new Map<number, PerLayer>()
  const getOrInit = (n: number): PerLayer => {
    const existing = byLayer.get(n)
    if (existing !== undefined) return existing
    const fresh = emptyLayer()
    byLayer.set(n, fresh)
    return fresh
  }

  for (const v of preset.variables) {
    const tail = tailAfterPreset(preset.presetKey, v.path)
    const layerMatch = /^layer-(\d+)\/(.+)$/.exec(tail)
    const leaf = layerMatch !== null ? layerMatch[2] : tail
    const layerIndex = layerMatch !== null ? Number(layerMatch[1]) : 0
    const field = LEAF_TO_FIELD[leaf]
    if (field === undefined) continue
    const layer = getOrInit(layerIndex)
    assignField(layer, field, v)
  }
  return byLayer
}

function assignField(layer: PerLayer, field: keyof PerLayer, v: DiscoveredElevationVariable): void {
  if (v.value === null) return
  if (field === 'color') {
    if (typeof v.value === 'object') layer.color = v.value
    return
  }
  if (typeof v.value === 'number') {
    if (field === 'offsetX') layer.offsetX = v.value
    else if (field === 'offsetY') layer.offsetY = v.value
    else if (field === 'blur') layer.blur = v.value
    else if (field === 'spread') layer.spread = v.value
  }
}

function rgbaCss(c: { r: number; g: number; b: number; a: number }): string {
  const ch = (v: number): number => Math.round(Math.max(0, Math.min(1, v)) * 255)
  const a = Math.max(0, Math.min(1, c.a))
  return `rgba(${ch(c.r)}, ${ch(c.g)}, ${ch(c.b)}, ${a})`
}

/**
 * Detect inset mode from the preset path. Neumorphism encodes mode in the preset segment
 * (`.../inset/depth-N` vs `.../raised/depth-N`). Default elevation has no inset variant.
 */
function isInsetPreset(presetKey: string): boolean {
  return /\/inset\//.test(presetKey)
}

/**
 * Build a CSS `box-shadow` value from a preset. Multi-layer = comma-separated. Missing fields
 * default to 0 (offsets, blur, spread) or `transparent` (missing color drops the layer).
 *
 * `propertyOverrides` (optional) lets the caller swap in a DS variable's value for any
 * `layer-<N>:<prop>` slot, replacing whatever the preset would have contributed there. The
 * picker stores variableIds; the caller looks them up against `allVariables` and passes the
 * resolved DiscoveredElevationVariable record. Color slot accepts COLOR variables, numeric
 * slots (offset-x, offset-y, blur, spread) accept FLOAT variables.
 *
 * Returns `null` when no usable layers can be assembled -- caller leaves the source CSS alone.
 */
export function composeShadowCssFromPreset(
  preset: DiscoveredElevationPreset,
  propertyOverrides?: PropertyOverrideMap,
): string | null {
  const layers = bucketByLayer(preset)
  if (layers.size === 0) return null
  if (propertyOverrides !== undefined) applyPropertyOverrides(layers, propertyOverrides)
  const inset = isInsetPreset(preset.presetKey)
  const orderedKeys = Array.from(layers.keys()).sort((a, b) => a - b)
  const out: string[] = []
  for (const k of orderedKeys) {
    const layer = layers.get(k)
    if (layer === undefined || layer.color === null) continue
    const ox = layer.offsetX ?? 0
    const oy = layer.offsetY ?? 0
    const blur = layer.blur ?? 0
    const spread = layer.spread ?? 0
    const color = rgbaCss(layer.color)
    const parts = inset ? ['inset'] : []
    parts.push(`${ox}px`, `${oy}px`, `${blur}px`, `${spread}px`, color)
    out.push(parts.join(' '))
  }
  if (out.length === 0) return null
  return out.join(', ')
}

function applyPropertyOverrides(layers: Map<number, PerLayer>, overrides: PropertyOverrideMap): void {
  for (const slotKey of Object.keys(overrides)) {
    const m = /^layer-(\d+):(.+)$/.exec(slotKey)
    if (m === null) continue
    const layerIndex = Number(m[1])
    const leaf = m[2]
    const field = LEAF_TO_FIELD[leaf]
    if (field === undefined) continue
    let layer = layers.get(layerIndex)
    if (layer === undefined) {
      layer = emptyLayer()
      layers.set(layerIndex, layer)
    }
    assignField(layer, field, overrides[slotKey])
  }
}

/**
 * Build a CSS override stylesheet that re-binds `box-shadow` per selector based on which
 * elevation preset the user picked for that selector's snap signature. Used by the Builder's
 * Adapted preview iframe to mirror what the Figma emit pass will produce.
 *
 * `snapBySig[signatureKey]` carries the selectors that share that signature; we emit one
 * CSS rule per selector with `box-shadow: <composed> !important;` so the override beats the
 * source rule's specificity.
 */
export interface SelectorElevationOverride {
  readonly selector: string
  readonly shadowCss: string
}

export function buildElevationOverrideCss(overrides: readonly SelectorElevationOverride[]): string {
  if (overrides.length === 0) return ''
  return overrides
    .map((o) => `${o.selector} { box-shadow: ${o.shadowCss} !important; }`)
    .join('\n')
}
