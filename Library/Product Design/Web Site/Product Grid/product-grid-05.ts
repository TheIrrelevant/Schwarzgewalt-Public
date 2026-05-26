/**
 * @file product-grid-05.ts
 * @description Schwarzgewalt Product-Grid-05 -- 4x2 product grid
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid05(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-05', 4, 2)
}
