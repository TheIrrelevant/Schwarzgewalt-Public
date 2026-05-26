/**
 * @file product-grid-09.ts
 * @description Schwarzgewalt Product-Grid-09 -- 4x2 collection grid with section title
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-collections/2.html (MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid09(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-09', 4, 2, true, 'Featured Collection')
}
