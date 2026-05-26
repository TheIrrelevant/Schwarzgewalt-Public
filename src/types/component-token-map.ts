/**
 * @file Type definitions for Library/Component Tokens JSON files
 * @module types/component-token-map
 * @category type
 *
 * Static token mapping read from Library JSON. Step 2 uses aliases to create
 * Figma variables. Step 4 uses alias names to bind variables to components.
 */

export interface ComponentTokenSizeSpec {
  paddingY: number
  paddingX: number
  gap: number
  avatarSize?: number
  iconSize: number
  statusDotSize?: number
  spinnerSize?: number
  trackHeight?: number
  trackWidth?: number
  indicatorWidthPercent?: number
  textStyle: string
  spacingToken: string
  paddingYToken?: string
  paddingXToken?: string
  gapToken?: string
  cornerRadiusToken?: string
  [key: string]: unknown
}

export interface ComponentTokenShapeSpec {
  radius: number
  radiusToken?: string
}

export interface ComponentTokenMap {
  _metadata: {
    type: string
    description: string
    tier: string
    source: string
  }
  componentKey: string
  aliases: Record<string, string>
  sizes: Record<string, ComponentTokenSizeSpec>
  shapes?: Record<string, ComponentTokenShapeSpec>
}
