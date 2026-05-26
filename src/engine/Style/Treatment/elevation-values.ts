/**
 * @file Shared elevation shadow definitions for soft and glassmorphism treatments
 * @module engine/Style/Treatment/elevation-values
 * @category engine
 */

export interface ElevationDef {
  readonly offsetX: number
  readonly offsetY: number
  readonly blur: number
  readonly spread: number
  readonly color: string
}

export const ELEVATION_VALUES: Record<string, ElevationDef> = {
  'elevation-0': { offsetX: 0, offsetY: 0, blur: 0, spread: 0, color: 'transparent' },
  'elevation-1': { offsetX: 0, offsetY: 2, blur: 4, spread: 0, color: '#00000026' },
  'elevation-2': { offsetX: 0, offsetY: 4, blur: 8, spread: 0, color: '#00000033' },
  'elevation-3': { offsetX: 0, offsetY: 6, blur: 12, spread: 0, color: '#00000040' },
  'elevation-4': { offsetX: 0, offsetY: 8, blur: 24, spread: 0, color: '#0000004D' },
  'elevation-5': { offsetX: 0, offsetY: 12, blur: 32, spread: 0, color: '#00000059' },
}
