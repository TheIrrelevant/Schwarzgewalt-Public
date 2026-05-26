/**
 * @file Tests for global typography system text style generation in Step 2
 * @module engine/step2/build-typography-styles.test
 * @category test
 */

import { describe, expect, it } from 'vitest'
import { buildSystemTextStyles } from './build-typography-styles'
import { INITIAL_WIZARD_STATE } from '../../../types/wizard'

describe('buildSystemTextStyles', () => {
  it('builds global typography style names instead of component-scoped paths', () => {
    const styles = buildSystemTextStyles(INITIAL_WIZARD_STATE)

    expect(styles).toHaveLength(20)
    expect(styles.some((style) => style.name === 'H1 Headline')).toBe(true)
    expect(styles.some((style) => style.name === 'H2 Headline')).toBe(true)
    expect(styles.some((style) => style.name === 'B1 Regular')).toBe(true)
    expect(styles.some((style) => style.name === 'B2 Regular')).toBe(true)
    expect(styles.some((style) => style.name === 'L1 Medium')).toBe(true)
    expect(styles.filter((style) => style.name === 'Button Medium')).toHaveLength(1)
    expect(styles.some((style) => style.name === 'Overline Medium')).toBe(true)
    expect(styles.some((style) => style.name.includes('/'))).toBe(false)
  })
})
