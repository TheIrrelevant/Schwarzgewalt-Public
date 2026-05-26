/**
 * @file Tests for the fixed-layout Step 3 indentation schematic spec
 * @module engine/step3/schematic-indentation.test
 * @category test
 */

import { describe, expect, it } from 'vitest'
import { buildIndentationSchematicSpec } from './schematic-indentation'
import type { DesignVariableMap } from '../../../types/variables'
import type { WizardState } from '../../../types/wizard'
import { INITIAL_WIZARD_STATE } from '../../../types/wizard'

const variables: DesignVariableMap = {
  'space-1': { $type: 'number', $value: 4 },
  'space-2': { $type: 'number', $value: 8 },
  'space-3': { $type: 'number', $value: 12 },
  'space-4': { $type: 'number', $value: 16 },
  'space-5': { $type: 'number', $value: 20 },
  'space-6': { $type: 'number', $value: 24 },
  'space-7': { $type: 'number', $value: 32 },
  'space-8': { $type: 'number', $value: 40 },
  'space-9': { $type: 'number', $value: 48 },
}

describe('buildIndentationSchematicSpec', () => {
  it('builds the live indentation board from spacing tokens', () => {
    const state: WizardState = {
      ...INITIAL_WIZARD_STATE,
      spacing: {
        ...INITIAL_WIZARD_STATE.spacing,
        baseUnit: 4,
      },
    }

    const spec = buildIndentationSchematicSpec(state, variables)

    expect(spec.pageName).toBe('06 — Indentation')
    expect(spec.frameName).toBe('Indentation Schematic')
    expect(spec.scaleSection.steps.map((step) => step.value)).toEqual([4, 8, 12, 16, 20, 24, 32, 40, 48])
    expect(spec.exampleSection.annotationToken).toBe('space-3')
    expect(spec.exampleSection.annotationValue).toBe(12)
    expect(spec.baseUnit).toBe(4)
  })
})
