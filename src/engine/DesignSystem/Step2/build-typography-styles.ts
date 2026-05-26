/**
 * @file Build global design-system typography styles for Step 2 Figma injection
 * @module engine/step2/build-typography-styles
 * @category engine
 */

import { buildScale } from '../../../core/tokens/scale-presets'
import { resolveStyleProfile } from '../../../core/style/style-profile'
import type { ComponentTextStyleDefinition } from '../../../types/component-tokens'
import type { TypographyTokenEntry } from '../../../types/tokens'
import type { WizardState } from '../../../types/wizard'

const TYPOGRAPHY_STYLE_NAMES: Record<string, string> = {
  'heading-hero': 'H1 Headline',
  'heading-xxl': 'H2 Headline',
  'heading-xl': 'H3 Headline',
  'heading-lg': 'H4 Headline',
  'heading-md': 'H5 Headline',
  'heading-sm': 'H6 Headline',
  'heading-xs': 'Subtitle',
  'body-lg': 'B1 Regular',
  'body-md': 'B2 Regular',
  'body-sm': 'B3 Regular',
  'body-xs': 'B4 Regular',
  'body-xxs': 'B5 Regular',
  'ui-label': 'L1 Medium',
  'ui-label-sm': 'L2 Medium',
  'ui-button': 'Button Medium',
  'ui-caption': 'Caption Regular',
  'ui-overline': 'Overline Medium',
  'code-lg': 'Code Large',
  'code-md': 'Code Regular',
  'code-sm': 'Code Small',
}

const EXCLUDED_TYPOGRAPHY_STYLES = new Set([
  'ui-button-sm',
])

export function buildSystemTextStyles(state: WizardState): ComponentTextStyleDefinition[] {
  const profile = resolveStyleProfile(state.selectedDesignSystem, state.selectedLeader)
  const scale = buildScale(
    state.typography.headingFont,
    state.typography.bodyFont,
    state.typography.monoFont,
    profile.typeScaleMultiplier,
    state.figmaAvailableFonts,
  )

  return scale
    .filter((entry) => !EXCLUDED_TYPOGRAPHY_STYLES.has(entry.name))
    .map((entry) => toSystemTextStyle(entry))
}

function toSystemTextStyle(entry: TypographyTokenEntry): ComponentTextStyleDefinition {
  return {
    name: TYPOGRAPHY_STYLE_NAMES[entry.name] ?? fallbackStyleName(entry.name),
    componentKey: 'typography',
    fontFamily: entry.fontFamily,
    fontSize: entry.fontSize,
    fontWeight: entry.fontWeight,
    lineHeight: entry.lineHeight,
    letterSpacing: entry.letterSpacing ?? 0,
    textCase: entry.textTransform,
  }
}

function fallbackStyleName(name: string): string {
  return name
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
