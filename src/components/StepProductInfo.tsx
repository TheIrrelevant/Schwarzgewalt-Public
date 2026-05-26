/**
 * @file Product Info phase — product type, category, and name selection
 * @module components/step-product-info
 * @category wizard
 */

import type { WizardState, WizardAction } from '../types/wizard'
import type { ProductType } from '../types/product-design'
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPE_DESCRIPTIONS } from '../types/product-design'
import { PRODUCT_CATEGORIES } from '../data/product-presets'
import { SelectCard } from './ui/SelectCard'
import { SectionHeader } from './ui/SectionHeader'

const PRODUCT_TYPES: readonly ProductType[] = ['web', 'app', 'desktop', 'custom-component']
const DISABLED_PRODUCT_TYPES: ReadonlySet<ProductType> = new Set(['app', 'desktop'])

interface StepProductInfoProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

export function StepProductInfo({ state, dispatch }: StepProductInfoProps) {
  const categories = state.productType ? PRODUCT_CATEGORIES[state.productType] : []
  const showCategory = state.productType !== null && state.productType !== 'custom-component'

  return (
    <div className="flex flex-col gap-8">
      <section>
        <SectionHeader>Product Type</SectionHeader>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {PRODUCT_TYPES.map((type) => {
            const isDisabled = DISABLED_PRODUCT_TYPES.has(type)
            return (
              <SelectCard
                key={type}
                label={PRODUCT_TYPE_LABELS[type]}
                description={PRODUCT_TYPE_DESCRIPTIONS[type]}
                isSelected={state.productType === type}
                onClick={() => dispatch({ type: 'SET_PRODUCT_TYPE', productType: type })}
                disabled={isDisabled}
                badge={isDisabled ? 'Coming soon' : undefined}
              />
            )
          })}
        </div>
      </section>

      {showCategory && (
        <section>
          <SectionHeader>Category</SectionHeader>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {categories.map((cat) => (
              <SelectCard
                key={cat.key}
                label={cat.label}
                description={cat.description}
                isSelected={state.productCategory === cat.key}
                onClick={() => dispatch({ type: 'SET_PRODUCT_CATEGORY', category: cat.key })}
              />
            ))}
          </div>
        </section>
      )}

      {state.productType !== null && (
        <section>
          <SectionHeader>Product Name</SectionHeader>
          <input
            type="text"
            value={state.productName}
            onChange={(e) => dispatch({ type: 'SET_PRODUCT_NAME', name: e.target.value })}
            placeholder="Enter product name"
            className="w-full px-3 py-2.5 rounded-default text-sm bg-obsidian text-bone border border-ash/20 placeholder:text-ash/30 focus:border-ash/60 focus:outline-none transition-colors"
          />
        </section>
      )}
    </div>
  )
}
