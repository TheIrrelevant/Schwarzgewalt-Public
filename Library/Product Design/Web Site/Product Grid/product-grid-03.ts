/**
 * @file product-grid-03.ts
 * @description Schwarzgewalt Product-Grid-03 -- four-column product row
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid03(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-03', 4, 1)
}
