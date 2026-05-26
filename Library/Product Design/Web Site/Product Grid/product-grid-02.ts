/**
 * @file product-grid-02.ts
 * @description Schwarzgewalt Product-Grid-02 -- three-column product trio
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-cards (curated, MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid02(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-02', 3, 1)
}
