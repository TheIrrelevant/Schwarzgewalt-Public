/**
 * @file Template registry — variant key → Figma-script build function
 * @module engine/ProductDesign/template-registry
 * @category engine
 * @depends library/product-design/index
 * @description
 *   Re-export of the auto-discovered registry from
 *   `@schwarzgewalt/library/Product Design/index`. The registry is the single
 *   source for both the wizard UI and the executor — adding a template file
 *   under `Library/Product Design/<ProductType>/<Category>/` registers it
 *   automatically.
 */

export { TEMPLATE_REGISTRY } from '@schwarzgewalt/library/Product Design/index'
