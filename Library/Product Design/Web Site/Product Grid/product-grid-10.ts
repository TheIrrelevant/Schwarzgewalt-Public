/**
 * @file product-grid-10.ts
 * @description Schwarzgewalt Product-Grid-10 -- 3x2 collection with title and subtitle
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-collections (curated, MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid10(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-10', 3, 2, true, 'Studio Picks', 'Curated weekly by the studio team. Limited runs, ships free.')
}
