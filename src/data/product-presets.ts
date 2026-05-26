/**
 * @file Product type and category preset definitions
 * @module data/product-presets
 * @category data
 */

import type { ProductType } from '../types/product-design'

export interface ProductCategory {
  readonly key: string
  readonly label: string
  readonly description: string
}

export const PRODUCT_CATEGORIES: Record<ProductType, readonly ProductCategory[]> = {
  web: [
    { key: 'portfolio', label: 'Portfolio', description: 'Personal or agency showcase' },
    { key: 'saas', label: 'SaaS', description: 'Software as a service platform' },
    { key: 'ecommerce', label: 'E-commerce', description: 'Online store or marketplace' },
    { key: 'blog', label: 'Blog', description: 'Content-driven publication' },
    { key: 'landing', label: 'Landing Page', description: 'Single-page conversion flow' },
    { key: 'corporate', label: 'Corporate', description: 'Company or enterprise website' },
    { key: 'agency', label: 'Agency', description: 'Creative or digital agency site' },
  ],
  app: [
    { key: 'social', label: 'Social', description: 'Social networking or community' },
    { key: 'productivity', label: 'Productivity', description: 'Task management or workflow tools' },
    { key: 'finance', label: 'Finance', description: 'Banking, payments, or investment' },
    { key: 'health', label: 'Health', description: 'Fitness, wellness, or medical' },
    { key: 'ecommerce', label: 'E-commerce', description: 'Mobile shopping experience' },
  ],
  desktop: [
    { key: 'dashboard', label: 'Dashboard', description: 'Analytics or monitoring panel' },
    { key: 'ide', label: 'IDE', description: 'Code editor or development tool' },
    { key: 'creative', label: 'Creative Tool', description: 'Design, video, or audio editor' },
  ],
  'custom-component': [
    { key: 'form', label: 'Form', description: 'Input groups, validation, multi-step forms' },
    { key: 'navigation', label: 'Navigation', description: 'Menus, sidebars, breadcrumbs' },
    { key: 'data-display', label: 'Data Display', description: 'Tables, cards, lists, grids' },
    { key: 'feedback', label: 'Feedback', description: 'Alerts, toasts, modals, dialogs' },
    { key: 'layout', label: 'Layout', description: 'Containers, sections, page shells' },
    { key: 'media', label: 'Media', description: 'Image galleries, video players, carousels' },
  ],
}
