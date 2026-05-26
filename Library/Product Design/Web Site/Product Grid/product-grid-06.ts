/**
 * @file product-grid-06.ts
 * @description Schwarzgewalt Product-Grid-06 -- 4x3 dense product grid
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid06(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-06', 4, 3)
}
