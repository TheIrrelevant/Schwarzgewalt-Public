/**
 * @file product-grid-07.ts
 * @description Schwarzgewalt Product-Grid-07 -- five-column wide product row
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid07(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-07', 5, 1)
}
