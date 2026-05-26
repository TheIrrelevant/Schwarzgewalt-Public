/**
 * @file Tests for grouped Figma variable naming in Step 2
 * @module engine/step2/token-name-mapping.test
 * @category test
 */

import { describe, expect, it } from 'vitest'
import { mapSystemTokenNameToFigmaPath } from './token-name-mapping'

describe('mapSystemTokenNameToFigmaPath', () => {
  it('groups color scales by family and shade', () => {
    expect(mapSystemTokenNameToFigmaPath('primary-500')).toBe('color/primary/500')
    expect(mapSystemTokenNameToFigmaPath('neutral-50')).toBe('color/neutral/50')
  })

  it('groups spacing, shape, and sizing tokens under category paths', () => {
    expect(mapSystemTokenNameToFigmaPath('space-4')).toBe('spacing/space/4')
    expect(mapSystemTokenNameToFigmaPath('corner-md')).toBe('shape/corner/md')
    expect(mapSystemTokenNameToFigmaPath('size-lg')).toBe('sizing/size/lg')
    expect(mapSystemTokenNameToFigmaPath('image-sm')).toBe('sizing/image/sm')
    expect(mapSystemTokenNameToFigmaPath('image-xl')).toBe('sizing/image/xl')
  })

  it('groups typography families and scales under typography paths', () => {
    expect(mapSystemTokenNameToFigmaPath('font-heading')).toBe('typography/family/heading')
    expect(mapSystemTokenNameToFigmaPath('font-size-sm')).toBe('typography/size/sm')
    expect(mapSystemTokenNameToFigmaPath('font-weight-bold')).toBe('typography/weight/bold')
    expect(mapSystemTokenNameToFigmaPath('line-height-normal')).toBe('typography/line-height/normal')
    expect(mapSystemTokenNameToFigmaPath('letter-spacing-wide')).toBe('typography/letter-spacing/wide')
  })

  it('groups utility and accessibility tokens predictably', () => {
    expect(mapSystemTokenNameToFigmaPath('background')).toBe('color/utility/background')
    expect(mapSystemTokenNameToFigmaPath('opacity-40')).toBe('opacity/40')
    expect(mapSystemTokenNameToFigmaPath('focus-ring-color')).toBe('a11y/focus-ring/color')
    expect(mapSystemTokenNameToFigmaPath('icon-stroke-medium')).toBe('icon/stroke/medium')
  })
})
