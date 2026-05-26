/**
 * @file Step 3 fixed-layout schematic orchestrator scaffold
 * @module engine/step3/build-schematics
 * @category engine
 */

import type { ExecutionPlan, ExecutionStep } from '../../../types/execution'
import type { WizardState } from '../../../types/wizard'
import type { DesignVariableMap } from '../../../types/variables'
import { buildColorSchematicSpec } from './schematic-color'
import { buildElevationSchematicSpec } from './schematic-elevation'
import { buildGridSchematicSpec } from './schematic-grid'
import { buildIndentationSchematicSpec } from './schematic-indentation'
import { buildIconographySchematicSpec, countIconographyIcons } from './schematic-iconography'
import { buildTypographySchematicSpec } from './schematic-typography'
import type { Step3BuildOutput } from './types'

export function buildStep3ExecutionPlan(
  state: WizardState,
  variables: DesignVariableMap,
): Step3BuildOutput {
  const color = buildColorSchematicSpec(variables)
  const typography = buildTypographySchematicSpec(state)
  const elevation = buildElevationSchematicSpec(variables)
  const iconography = buildIconographySchematicSpec()
  const grid = buildGridSchematicSpec(variables)
  const indentation = buildIndentationSchematicSpec(state, variables)

  const steps: ExecutionStep[] = [
    {
      id: 'step3-color-schematic',
      stepNumber: 3,
      title: 'Build Color Schematic',
      description: 'Build the fixed-layout color documentation page from the current token set.',
      tool: 'script',
      prompt: JSON.stringify(color, null, 2),
      estimatedTokens: countColorTokens(color),
      estimatedOps: undefined,
      dependencies: ['step2-system-variables', 'step2-component-aliases', 'step2-text-styles'],
      optional: false,
      enabled: true,
    },
    {
      id: 'step3-typography-schematic',
      stepNumber: 3,
      title: 'Build Typography Schematic',
      description: 'Build the fixed-layout typography documentation page from the current text-style system.',
      tool: 'script',
      prompt: JSON.stringify(typography, null, 2),
      estimatedTokens: countTypographyTokens(typography),
      estimatedOps: undefined,
      dependencies: ['step2-system-variables', 'step2-text-styles'],
      optional: false,
      enabled: true,
    },
    {
      id: 'step3-elevation-schematic',
      stepNumber: 3,
      title: 'Build Elevation Schematic',
      description: 'Build the fixed-layout elevation documentation page from the current shadow token set.',
      tool: 'script',
      prompt: JSON.stringify(elevation, null, 2),
      estimatedTokens: countElevationTokens(elevation),
      estimatedOps: undefined,
      dependencies: ['step2-system-variables', 'step2-text-styles'],
      optional: false,
      enabled: true,
    },
    {
      id: 'step3-iconography-schematic',
      stepNumber: 3,
      title: 'Build Iconography Schematic',
      description: 'Build the fixed-layout iconography documentation page from the local Lucide component library.',
      tool: 'script',
      prompt: JSON.stringify(iconography, null, 2),
      estimatedTokens: countIconographyTokens(iconography),
      estimatedOps: undefined,
      dependencies: ['step2-system-variables', 'step2-text-styles'],
      optional: false,
      enabled: true,
    },
    {
      id: 'step3-grid-schematic',
      stepNumber: 3,
      title: 'Build Grid Schematic',
      description: 'Build the fixed-layout grid system documentation page on the 8pt spacing system.',
      tool: 'script',
      prompt: JSON.stringify(grid, null, 2),
      estimatedTokens: countGridTokens(grid),
      estimatedOps: undefined,
      dependencies: ['step2-system-variables', 'step2-text-styles'],
      optional: false,
      enabled: true,
    },
    {
      id: 'step3-indentation-schematic',
      stepNumber: 3,
      title: 'Build Indentation Schematic',
      description: 'Build the fixed-layout indentation documentation page from the current spacing token system.',
      tool: 'script',
      prompt: JSON.stringify(indentation, null, 2),
      estimatedTokens: countIndentationTokens(indentation),
      estimatedOps: undefined,
      dependencies: ['step2-system-variables'],
      optional: false,
      enabled: true,
    },
  ]

  const plan: ExecutionPlan = {
    steps,
    totalEstimatedTokens: steps.reduce((sum, step) => sum + step.estimatedTokens, 0),
    totalEstimatedOps: 0,
  }

  return { color, typography, elevation, iconography, grid, indentation, plan }
}

function countColorTokens(output: Step3BuildOutput['color']): number {
  const swatchCount = output.familySections.reduce(
    (sectionSum, section) => sectionSum + section.families.reduce((familySum, family) => familySum + family.swatches.length, 0),
    0,
  )

  return swatchCount + output.gradientSection.gradients.length + output.borderSection.states.length + output.borderSection.semantic.length
}

function countTypographyTokens(output: Step3BuildOutput['typography']): number {
  return output.scaleSection.rows.length + output.examplesSection.examples.length
}

function countElevationTokens(output: Step3BuildOutput['elevation']): number {
  return output.rows.reduce((sum, row) => sum + row.cards.length, 0)
}

function countIconographyTokens(output: Step3BuildOutput['iconography']): number {
  return countIconographyIcons(output.categories) + output.categories.length
}

function countGridTokens(output: Step3BuildOutput['grid']): number {
  return output.columnGrid.desktop.columns + output.columnGrid.tablet.columns + output.columnGrid.mobile.columns + output.breakpointBar.items.length + output.breakpointTable.rows.length
}

function countIndentationTokens(output: Step3BuildOutput['indentation']): number {
  return output.scaleSection.steps.length + 3
}
