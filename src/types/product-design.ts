/**
 * @file Product Design step types and phase definitions
 * @module types/product-design
 * @category type
 */

export type ProductType = 'web' | 'app' | 'desktop' | 'custom-component'

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  web: 'Web',
  app: 'App',
  desktop: 'Desktop',
  'custom-component': 'Custom Component',
}

export const PRODUCT_TYPE_DESCRIPTIONS: Record<ProductType, string> = {
  web: 'Websites, landing pages, web applications',
  app: 'Mobile and tablet applications',
  desktop: 'Desktop software and dashboards',
  'custom-component': 'Standalone component library',
}

export type ProductDesignPhase = 0 | 1 | 2 | 3

export const PRODUCT_DESIGN_PHASE_LABELS: Record<ProductDesignPhase, string> = {
  0: 'Info',
  1: 'Details',
  2: 'Builder',
  3: 'Content',
}

export interface ProductDesignState {
  readonly currentPhase: ProductDesignPhase
  readonly completedPhases: ReadonlySet<ProductDesignPhase>
}

export const INITIAL_PRODUCT_DESIGN_STATE: ProductDesignState = {
  currentPhase: 0,
  completedPhases: new Set(),
}

export interface SectionTemplate {
  readonly key: string
  readonly label: string
  readonly variants: readonly TemplateVariant[]
}

export interface TemplateVariant {
  readonly key: string
  readonly label: string
  readonly previewUrl?: string
}

export interface ProductSection {
  readonly sectionKey: string
  readonly variantKey: string
}

export interface ProductPage {
  readonly id: string
  readonly name: string
  readonly sections: readonly ProductSection[]
}

export const MAX_PAGES = 10
export const DEFAULT_MULTI_PAGE_COUNT = 3

function generatePageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `page-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`
}

export function createPage(name: string): ProductPage {
  return { id: generatePageId(), name, sections: [] }
}

export function defaultMultiPagePages(): readonly ProductPage[] {
  return Array.from({ length: DEFAULT_MULTI_PAGE_COUNT }, (_, i) => createPage(`Page ${i + 1}`))
}
