/**
 * @file Step 3 schematic planning types for fixed-layout design system documentation
 * @module engine/step3/types
 * @category engine
 */

import type { ExecutionPlan } from '../../../types/execution'
import type { ShadowCompositeValue } from '../../../types/system-tokens'

export interface SchematicFramePosition {
  x: number
  y: number
}

export interface ColorSwatchSpec {
  token: string
  label: string
}

export interface ColorGradientSpec {
  label: string
  fromToken: string
  toToken: string
}

export interface BorderExampleSpec {
  label: string
  token: string
  strokeWeight: number
}

export interface ColorFamilySectionSpec {
  id: string
  title: string
  families: Array<{
    label: string
    swatches: ColorSwatchSpec[]
  }>
}

export interface ColorGradientSectionSpec {
  id: string
  title: string
  gradients: ColorGradientSpec[]
}

export interface ColorBorderSectionSpec {
  id: string
  title: string
  states: BorderExampleSpec[]
  semantic: BorderExampleSpec[]
}

export interface ColorSchematicSpec {
  pageName: string
  frameName: string
  position: SchematicFramePosition
  header: {
    sectionNumber: string
    title: string
    description: string
  }
  familySections: ColorFamilySectionSpec[]
  gradientSection: ColorGradientSectionSpec
  borderSection: ColorBorderSectionSpec
}

export interface TypographyScaleColumnSpec {
  label: string
  value: string
}

export interface TypographyScaleRowSpec {
  id: string
  label: string
  previewText: string
  styleName: string
  columns: TypographyScaleColumnSpec[]
}

export interface TypographyExampleSpec {
  id: string
  label: string
  styleName: string
  sampleText: string
  maxWidth: number
  emphasizeLabel?: boolean
}

export interface TypographySchematicSpec {
  pageName: string
  frameName: string
  position: SchematicFramePosition
  header: {
    sectionNumber: string
    title: string
    description: string
  }
  scaleSection: {
    title: string
    columns: string[]
    rows: TypographyScaleRowSpec[]
  }
  examplesSection: {
    title: string
    examples: TypographyExampleSpec[]
  }
}

export interface ElevationCardSpec {
  id: string
  token: string
  label: string
  cssValue: string
  shadow: ShadowCompositeValue
}

export interface ElevationSchematicSpec {
  pageName: string
  frameName: string
  position: SchematicFramePosition
  header: {
    sectionNumber: string
    title: string
    description: string
  }
  rows: Array<{
    id: string
    cards: ElevationCardSpec[]
  }>
}

export interface IconReferenceSpec {
  id: string
  name: string
}

export interface IconRowSpec {
  id: string
  icons: IconReferenceSpec[]
}

export interface IconCategorySectionSpec {
  id: string
  title: string
  description: string
  rows: IconRowSpec[]
}

export interface IconographySchematicSpec {
  pageName: string
  frameName: string
  position: SchematicFramePosition
  header: {
    sectionNumber: string
    title: string
    description: string
  }
  iconSizeToken: string
  strokeToken: string
  categories: IconCategorySectionSpec[]
  footerBadge: {
    label: string
  }
}

export interface GridBreakpointBadgeSpec {
  id: string
  label: string
  device: string
}

export interface GridBreakpointRowSpec {
  id: string
  screenWidth: string
  columns: string
  device: string
  columnWidth: string
}

export interface GridPreviewSpec {
  id: string
  name: string
  frameName: string
  description: string
  frameWidth: number
  frameHeight: number
  columns: number
  columnWidth: number
  gutter: number
  leftMargin: number
  rightMargin: number
}

export interface GridSchematicSpec {
  pageName: string
  frameName: string
  position: SchematicFramePosition
  header: {
    sectionNumber: string
    title: string
    description: string
  }
  columnGrid: {
    title: string
    desktop: GridPreviewSpec
    tablet: GridPreviewSpec
    mobile: GridPreviewSpec
  }
  breakpointBar: {
    title: string
    items: GridBreakpointBadgeSpec[]
  }
  breakpointTable: {
    title: string
    headers: string[]
    rows: GridBreakpointRowSpec[]
  }
}

export interface IndentationScaleStepSpec {
  id: string
  token: string
  value: number
}

export interface IndentationSchematicSpec {
  pageName: string
  frameName: string
  position: SchematicFramePosition
  baseUnit: number
  header: {
    sectionNumber: string
    title: string
    description: string
  }
  scaleSection: {
    title: string
    steps: IndentationScaleStepSpec[]
  }
  exampleSection: {
    title: string
    overline: string
    headline: string
    body: string
    buttonLabel: string
    annotationToken: string
    annotationValue: number
  }
  footerNote: string
}

export interface Step3BuildOutput {
  color: ColorSchematicSpec
  typography: TypographySchematicSpec
  elevation: ElevationSchematicSpec
  iconography: IconographySchematicSpec
  grid: GridSchematicSpec
  indentation: IndentationSchematicSpec
  plan: ExecutionPlan
}
