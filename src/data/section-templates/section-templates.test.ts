/**
 * @file Section template index integration tests
 * @module data/section-templates/section-templates.test
 * @category test
 * @depends library/product-design/index
 */

import { describe, it, expect } from 'vitest'
import {
  TEMPLATE_INDEX,
  TEMPLATE_REGISTRY,
  PRODUCT_CATEGORY_PRESETS,
  getSectionTemplatesFor,
} from '@schwarzgewalt/library/Product Design/index'
import { getSectionTemplates } from './index'

describe('Library Product Design index', () => {
  it('discovers web templates from filesystem', () => {
    expect(TEMPLATE_INDEX.web.length).toBeGreaterThan(0)
  })

  it('parses category and variant from filename', () => {
    const header01 = TEMPLATE_INDEX.web.find((e) => e.variantKey === 'header-01')
    expect(header01).toBeDefined()
    expect(header01?.categoryKey).toBe('header')
    expect(header01?.variantNumber).toBe(1)
    expect(typeof header01?.build).toBe('function')
  })

  it('every TEMPLATE_INDEX entry is reachable through TEMPLATE_REGISTRY', () => {
    for (const entries of Object.values(TEMPLATE_INDEX)) {
      for (const entry of entries) {
        expect(TEMPLATE_REGISTRY[entry.variantKey]).toBe(entry.build)
      }
    }
  })

  it('every preset references a category that has variants', () => {
    for (const [productType, presets] of Object.entries(PRODUCT_CATEGORY_PRESETS)) {
      const known = new Set(
        TEMPLATE_INDEX[productType as keyof typeof TEMPLATE_INDEX].map((e) => e.categoryKey),
      )
      for (const [presetKey, categories] of Object.entries(presets)) {
        for (const cat of categories) {
          expect(known, `${productType}/${presetKey} references unknown "${cat}"`).toContain(cat)
        }
      }
    }
  })

  it('returns all web categories in canonical order regardless of productCategory', () => {
    const expected = [
      'header',
      'features',
      'contents',
      'blog',
      'gallery',
      'product-grid',
      'pricings',
      'testimonials',
      'teams',
      'experience',
      'faq',
      'filter-bar',
      'cart',
      'call-to-action',
      'forms',
      'contacts',
      'footer',
    ]
    for (const productCategory of ['saas', 'portfolio', 'landing', 'blog', 'agency', 'nonexistent']) {
      const keys = getSectionTemplatesFor('web', productCategory).map((s) => s.key)
      expect(keys, `productCategory=${productCategory}`).toEqual(expected)
    }
  })

  it('Header is always first and Footer is always last', () => {
    for (const productCategory of ['saas', 'portfolio', 'landing', 'blog', 'agency']) {
      const keys = getSectionTemplatesFor('web', productCategory).map((s) => s.key)
      expect(keys[0], `first should be header for ${productCategory}`).toBe('header')
      expect(keys[keys.length - 1], `last should be footer for ${productCategory}`).toBe('footer')
    }
  })

  it('returns empty list for unknown product type', () => {
    expect(getSectionTemplates('unknown', 'foo')).toEqual([])
  })

  it('returns empty list for product types with no Library content', () => {
    expect(TEMPLATE_INDEX.app).toEqual([])
    expect(TEMPLATE_INDEX.desktop).toEqual([])
    expect(TEMPLATE_INDEX['custom-component']).toEqual([])
  })

  it('groups variants under correct category with sorted variant numbers', () => {
    const sections = getSectionTemplatesFor('web', 'saas')
    const header = sections.find((s) => s.key === 'header')
    expect(header).toBeDefined()
    expect(header!.variants.length).toBeGreaterThan(1)
    const numbers = header!.variants.map((v) => Number.parseInt(v.key.split('-').pop() ?? '0', 10))
    const sorted = [...numbers].sort((a, b) => a - b)
    expect(numbers).toEqual(sorted)
  })
})
