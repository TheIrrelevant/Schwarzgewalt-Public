/**
 * @file product-grid-04.ts
 * @description Schwarzgewalt Product-Grid-04 -- 3x2 product grid
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid04(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-04', 3, 2)
}
