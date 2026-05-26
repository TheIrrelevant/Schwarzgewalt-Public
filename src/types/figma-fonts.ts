/**
 * @file Shared types for live Figma font registry data
 * @module types/figma-fonts
 * @category type
 */

export interface AvailableFigmaFont {
  family: string
  styles: string[]
  weights: number[]
  italic: boolean
}
