/**
 * @file Component specification types and interfaces
 * @module types/components
 * @category type
 */

export const ComponentCategory = {
  buttons: "buttons",
  inputs: "inputs",
  navigation: "navigation",
  data_display: "data_display",
  feedback: "feedback",
  layout: "layout",
  overlay: "overlay",
} as const

export type ComponentCategory = (typeof ComponentCategory)[keyof typeof ComponentCategory]

export const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  [ComponentCategory.buttons]: "Buttons",
  [ComponentCategory.inputs]: "Inputs",
  [ComponentCategory.navigation]: "Navigation",
  [ComponentCategory.data_display]: "Data Display",
  [ComponentCategory.feedback]: "Feedback",
  [ComponentCategory.layout]: "Layout",
  [ComponentCategory.overlay]: "Overlay",
}

export interface ComponentVariant {
  name: string
  description: string
}

export interface ComponentSize {
  name: string
  height: number
  padding: number
  fontSize: number
}

export const ComponentClass = {
  primitive: "primitive",
  composite: "composite",
  shell: "shell",
} as const

export type ComponentClass = (typeof ComponentClass)[keyof typeof ComponentClass]

export const COMPONENT_CLASS_LABELS: Record<ComponentClass, string> = {
  [ComponentClass.primitive]: "Primitive",
  [ComponentClass.composite]: "Composite",
  [ComponentClass.shell]: "Shell",
}

export interface ComponentSpec {
  key: string
  label: string
  category: ComponentCategory
  class: ComponentClass
  description: string
  variants: ComponentVariant[]
  sizes: ComponentSize[]
  dependencies: string[]
  tokenDependencies: string[]
  estimatedOps: number
}
