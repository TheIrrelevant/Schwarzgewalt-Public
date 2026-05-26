/**
 * @file Resolves Figma variant names to normalized interaction states
 * @module engine/Style/Treatment/variant-resolver
 * @category engine
 */

export function resolveVariantState(variantName: string): string {
  const lower = variantName.toLowerCase()
  if (lower.includes('disabled')) return 'disabled'
  if (lower.includes('focused') || lower.includes('focus')) return 'focused'
  if (lower.includes('active') || lower.includes('pressed')) return 'active'
  if (lower.includes('hover') || lower.includes('hovered')) return 'hover'
  return 'default'
}
