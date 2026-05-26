/**
 * @file Fixed-layout indentation schematic specification builder for Step 3
 * @module engine/step3/schematic-indentation
 * @category engine
 */

import type { WizardState } from '../../../types/wizard'
import type { DesignVariableMap } from '../../../types/variables'
import type { IndentationSchematicSpec } from './types'

const SCALE_TOKENS = ['space-1', 'space-2', 'space-3', 'space-4', 'space-5', 'space-6', 'space-7', 'space-8', 'space-9'] as const
const ANNOTATION_TOKEN = 'space-3'

export function buildIndentationSchematicSpec(
  state: WizardState,
  variables: DesignVariableMap,
  position = { x: 0, y: 0 },
): IndentationSchematicSpec {
  const baseUnit = state.spacing.baseUnit
  const steps = SCALE_TOKENS.map((token, index) => ({
    id: `step-${index + 1}`,
    token,
    value: getNumberTokenValue(token, variables),
  }))

  return {
    pageName: '06 — Indentation',
    frameName: 'Indentation Schematic',
    position,
    baseUnit,
    header: {
      sectionNumber: '06',
      title: 'Indentation',
      description: getHeaderDescription(baseUnit),
    },
    scaleSection: {
      title: 'Spacing Scale',
      steps,
    },
    exampleSection: {
      title: 'EXAMPLE OF USE',
      overline: 'Latest News',
      headline: 'The smarter way to\nmanage data',
      body: 'Omnicloud uses modular compute, storage, and networking components paired with the cloud virtualization software to create pools of IT resources, independently scaling and allocating capacity, and automatically configuring resources to fulfill application requirements.',
      buttonLabel: 'Get started',
      annotationToken: ANNOTATION_TOKEN,
      annotationValue: getNumberTokenValue(ANNOTATION_TOKEN, variables),
    },
    footerNote: 'Reference baselines for vertical alignment, instead of bounding boxes. This produces more accurate implementation across design software and platforms.',
  }
}

function getHeaderDescription(baseUnit: number): string {
  if (baseUnit === 4) {
    return 'For indentation or spacing definition, 4px it\'s a good basic unit to work with. The number 4 is easily multiplied, and provides flexible and consistent, yet distinct enough, steps between. Most measurements align to a 4px grid applied, which aligns both spacing and the overall layout.'
  }

  return 'For indentation or spacing definition, 8px creates a broader rhythm while keeping the system predictable. Larger intervals still snap to the shared spacing scale, so layout, padding, and vertical rhythm stay synchronized across the interface.'
}

function getNumberTokenValue(tokenName: string, variables: DesignVariableMap): number {
  const value = variables[tokenName]?.$value
  if (typeof value !== 'number') {
    throw new Error(`Indentation schematic requires numeric token "${tokenName}".`)
  }

  return value
}
