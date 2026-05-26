/**
 * @file Fixed-layout elevation schematic specification builder for Step 3
 * @module engine/step3/schematic-elevation
 * @category engine
 * @last-updated 2026-03-08T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added elevation schematic builder
 */

import type { DesignVariableMap } from '../../../types/variables'
import type { ShadowCompositeValue } from '../../../types/system-tokens'
import type { ElevationCardSpec, ElevationSchematicSpec } from './types'

const CARD_ORDER = [
  { token: 'elevation-0', label: 'None' },
  { token: 'elevation-1', label: 'Extra low' },
  { token: 'elevation-2', label: 'Low' },
  { token: 'elevation-3', label: 'Medium' },
  { token: 'elevation-4', label: 'High' },
  { token: 'elevation-5', label: 'Extra high' },
] as const

export function buildElevationSchematicSpec(
  variables: DesignVariableMap,
  position = { x: 3000, y: 0 },
): ElevationSchematicSpec {
  const cards = CARD_ORDER.map((item, index) => toElevationCard(item.token, item.label, variables, index))

  return {
    pageName: '03 — Elevation',
    frameName: 'Elevation Schematic',
    position,
    header: {
      sectionNumber: '03',
      title: 'Elevation',
      description: 'Shadow tokens define the visual depth hierarchy. Each level corresponds to a CSS box-shadow value.',
    },
    rows: [
      { id: 'row-1', cards: cards.slice(0, 2) },
      { id: 'row-2', cards: cards.slice(2, 4) },
      { id: 'row-3', cards: cards.slice(4, 6) },
    ],
  }
}

function toElevationCard(
  token: string,
  label: string,
  variables: DesignVariableMap,
  index: number,
): ElevationCardSpec {
  const variable = variables[token]
  if (!variable || variable.$type !== 'shadow') {
    throw new Error(`Step 3 could not build the elevation schematic because shadow token "${token}" is missing.`)
  }

  const shadow = variable.$value as ShadowCompositeValue

  return {
    id: `elevation-card-${index + 1}`,
    token,
    label,
    cssValue: toCssShadowValue(shadow),
    shadow,
  }
}

function toCssShadowValue(shadow: ShadowCompositeValue): string {
  if (shadow.blur === 0 && shadow.offsetX === 0 && shadow.offsetY === 0 && shadow.spread === 0) {
    return 'box-shadow: 0 0 0 0 rgba(0,0,0,0);'
  }

  return `box-shadow: ${shadow.offsetX}px ${shadow.offsetY}px ${shadow.blur}px ${shadow.spread}px ${toCssColor(shadow.color)};`
}

function toCssColor(value: string): string {
  if (value === 'transparent') {
    return 'rgba(0,0,0,0)'
  }

  const hex = value.replace('#', '')
  const normalized = hex.length === 8 ? hex : `${hex}FF`
  const red = Number.parseInt(normalized.slice(0, 2), 16)
  const green = Number.parseInt(normalized.slice(2, 4), 16)
  const blue = Number.parseInt(normalized.slice(4, 6), 16)
  const alpha = Math.round((Number.parseInt(normalized.slice(6, 8), 16) / 255) * 100) / 100

  return `rgba(${red},${green},${blue},${alpha})`
}
