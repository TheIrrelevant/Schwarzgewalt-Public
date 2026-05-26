/**
 * @file Fixed-layout typography schematic specification builder for Step 3
 * @module engine/step3/schematic-typography
 * @category engine
 * @last-updated 2026-03-07T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added fixed typography documentation schematic builder
 */

import { buildSystemTextStyles } from '../Step2/build-typography-styles'
import type { WizardState } from '../../../types/wizard'
import type { TypographySchematicSpec } from './types'

const TYPOGRAPHY_EXAMPLES = [
  {
    id: 'example-kicker',
    label: 'Body large',
    styleName: 'B1 Regular',
    sampleText: 'LATEST NEWS',
    maxWidth: 508,
  },
  {
    id: 'example-headline',
    label: 'H2 headline',
    styleName: 'H2 Headline',
    sampleText: 'The smarter way to manage data',
    maxWidth: 508,
  },
  {
    id: 'example-body-copy',
    label: 'Body large',
    styleName: 'B1 Regular',
    sampleText: 'Omnicloud uses modular compute, storage, and networking components paired with the cloud virtualization software to create pools of IT resources, independently scaling and allocating capacity, and automatically configuring resources to fulfill application requirements.',
    maxWidth: 508,
  },
  {
    id: 'example-button',
    label: 'Button',
    styleName: 'Button Medium',
    sampleText: 'Get started',
    maxWidth: 140,
    emphasizeLabel: true,
  },
] as const

export function buildTypographySchematicSpec(
  state: WizardState,
  position = { x: 1500, y: 0 },
): TypographySchematicSpec {
  const textStyles = buildSystemTextStyles(state)
  const byName = new Map(textStyles.map((style) => [style.name, style]))

  return {
    pageName: '02 — Typography',
    frameName: 'Typography Schematic',
    position,
    header: {
      sectionNumber: '02',
      title: 'Typography',
      description: 'Typographic scale determines which typefaces will become a standard, but also how we organise a consistent hierarchy, which is going to build a predictable information architecture across the product.',
    },
    scaleSection: {
      title: 'Type Scale Table',
      columns: ['HIERARCHY', 'WEIGHT', 'SIZE', 'LINE HEIGHT'],
      rows: textStyles.map((style, index) => {
        return {
          id: `text-style-${index + 1}`,
          label: style.name,
          previewText: style.name,
          styleName: style.name,
          columns: [
            { label: 'WEIGHT', value: toWeightLabel(style.fontWeight) },
            { label: 'SIZE', value: `${style.fontSize}` },
            { label: 'LINE HEIGHT', value: toLineHeightLabel(style.lineHeight) },
          ],
        }
      }),
    },
    examplesSection: {
      title: 'EXAMPLE OF USE',
      examples: TYPOGRAPHY_EXAMPLES.map((example) => {
        if (!byName.has(example.styleName)) {
          throw new Error(`Step 3 could not build the typography example because style "${example.styleName}" is missing from Step 2.`)
        }

        return {
          ...example,
        }
      }),
    },
  }
}

function toWeightLabel(weight: number): string {
  if (weight >= 700) return 'Bold'
  if (weight >= 500) return 'Medium'
  return 'Light'
}

function toLineHeightLabel(value: number): string {
  const rounded = Math.round(value * 100) / 100
  const normalized = rounded.toFixed(2).replace(/\.?0+$/, '')
  return normalized
}
