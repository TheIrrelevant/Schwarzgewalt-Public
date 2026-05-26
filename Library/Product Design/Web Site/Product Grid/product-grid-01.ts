/**
 * @file product-grid-01.ts
 * @description Schwarzgewalt Product-Grid-01 -- two-column product pair
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid01(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-01', 2, 1)
}
