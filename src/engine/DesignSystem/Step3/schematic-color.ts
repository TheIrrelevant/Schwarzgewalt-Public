/**
 * @file Fixed-layout color schematic specification builder for Step 3
 * @module engine/step3/schematic-color
 * @category engine
 */

import type { DesignVariableMap } from '../../../types/variables'
import type {
  BorderExampleSpec,
  ColorFamilySectionSpec,
  ColorGradientSectionSpec,
  ColorSchematicSpec,
} from './types'

const SHADE_ORDER = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] as const

const FAMILY_SECTIONS: Array<{
  id: string
  title: string
  families: Array<{ key: string; label: string }>
}> = [
  {
    id: 'neutrals',
    title: 'NEUTRALS',
    families: [{ key: 'neutral', label: 'Neutral' }],
  },
  {
    id: 'primary-secondary',
    title: 'PRIMARY & SECONDARY COLORS',
    families: [
      { key: 'primary', label: 'Primary' },
      { key: 'secondary', label: 'Secondary' },
      { key: 'accent', label: 'Accent' },
    ],
  },
  {
    id: 'supporting',
    title: 'SUPPORTING COLORS',
    families: [
      { key: 'success', label: 'Success' },
      { key: 'warning', label: 'Warning' },
      { key: 'error', label: 'Error' },
      { key: 'info', label: 'Info' },
    ],
  },
]

const GRADIENT_TARGETS = [
  { key: 'secondary', label: 'Primary -> Secondary' },
  { key: 'accent', label: 'Primary -> Accent' },
  { key: 'success', label: 'Primary -> Success' },
  { key: 'warning', label: 'Primary -> Warning' },
  { key: 'error', label: 'Primary -> Error' },
  { key: 'info', label: 'Primary -> Info' },
] as const

const BORDER_STATES: BorderExampleSpec[] = [
  { label: 'Default', token: 'outline', strokeWeight: 1 },
  { label: 'Hover', token: 'outline', strokeWeight: 1.5 },
  { label: 'Active', token: 'outline', strokeWeight: 3 },
  { label: 'Focus', token: 'outline', strokeWeight: 3 },
  { label: 'Disabled', token: 'outline', strokeWeight: 1 },
]

const BORDER_SEMANTIC: BorderExampleSpec[] = [
  { label: 'Success', token: 'success-500', strokeWeight: 1.5 },
  { label: 'Warning', token: 'warning-500', strokeWeight: 1.5 },
  { label: 'Error', token: 'error-500', strokeWeight: 1.5 },
  { label: 'Info', token: 'info-500', strokeWeight: 1.5 },
]

export function buildColorSchematicSpec(
  variables: DesignVariableMap,
  position = { x: 0, y: 0 },
): ColorSchematicSpec {
  return {
    pageName: '01 — Color Palette',
    frameName: 'Color System Schematic',
    position,
    header: {
      sectionNumber: '01',
      title: 'Color System',
      description: 'The colors selected are designed to be harmonious, ensure accessible contrast, and distinguish interface elements and components from one another. Color is also used to add meaning and support design communication.',
    },
    familySections: FAMILY_SECTIONS.map((section) => buildFamilySection(section.id, section.title, section.families, variables)),
    gradientSection: buildGradientSection(variables),
    borderSection: {
      id: 'border',
      title: 'Border',
      states: BORDER_STATES.filter((item) => hasToken(variables, item.token)),
      semantic: BORDER_SEMANTIC.filter((item) => hasToken(variables, item.token)),
    },
  }
}

function buildFamilySection(
  id: string,
  title: string,
  families: Array<{ key: string; label: string }>,
  variables: DesignVariableMap,
): ColorFamilySectionSpec {
  return {
    id,
    title,
    families: families.map((family) => ({
      label: family.label,
      swatches: SHADE_ORDER
        .map((shade) => `${family.key}-${shade}`)
        .filter((token) => hasToken(variables, token))
        .map((token) => ({ token, label: token })),
    })),
  }
}

function buildGradientSection(variables: DesignVariableMap): ColorGradientSectionSpec {
  return {
    id: 'gradient',
    title: 'Gradient',
    gradients: GRADIENT_TARGETS
      .map((target) => ({
        label: target.label,
        fromToken: 'primary-500',
        toToken: `${target.key}-500`,
      }))
      .filter((gradient) => hasToken(variables, gradient.fromToken) && hasToken(variables, gradient.toToken)),
  }
}

function hasToken(variables: DesignVariableMap, token: string): boolean {
  return variables[token] !== undefined
}
