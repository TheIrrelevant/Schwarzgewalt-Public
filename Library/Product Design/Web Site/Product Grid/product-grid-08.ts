/**
 * @file product-grid-08.ts
 * @description Schwarzgewalt Product-Grid-08 -- collection row with section title
 * @category Product Grid
 * @author Amelia
 * @created 2026-05-08
 * @source HyperUI marketing/product-collections/1.html (MIT) -- https://github.com/markmead/hyperui
 */
import { buildProductGrid } from './_shared'
export function buildProductGrid08(rootFrameId: string): string {
  return buildProductGrid(rootFrameId, 'product-grid-08', 3, 1, true, 'Latest Drops')
}
