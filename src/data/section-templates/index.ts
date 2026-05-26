/**
 * @file Section template resolver — adapter over the Library index
 * @module data/section-templates/index
 * @category data
 * @depends library/product-design/index
 * @description
 *   Thin pass-through to the auto-discovered template index in
 *   `Library/Product Design/index.ts`. Kept as a stable import path for the
 *   wizard UI; all template data, category mapping, and per-product presets
 *   live in the Library index.
 */

import type { ProductType, SectionTemplate } from '../../types/product-design'
import { getSectionTemplatesFor } from '@schwarzgewalt/library/Product Design/index'

const PRODUCT_TYPES: readonly ProductType[] = ['web', 'app', 'desktop', 'custom-component']

function isProductType(value: string): value is ProductType {
  return (PRODUCT_TYPES as readonly string[]).includes(value)
}

export function getSectionTemplates(productType: string, category: string): readonly SectionTemplate[] {
  if (!isProductType(productType)) return []
  return getSectionTemplatesFor(productType, category)
}
