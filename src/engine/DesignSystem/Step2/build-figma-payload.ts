/**
 * @file Build Step 2 Figma payloads and execution plan for variables and text styles
 * @module engine/step2/build-figma-payload
 * @category engine
 */

import type { ExecutionPlan, ExecutionStep, McpCall } from '../../../types/execution'
import type { DesignVariableMap } from '../../../types/variables'
import type { ComponentTextStyleDefinition, ResolvedComponentAliasToken } from '../../../types/component-tokens'
import type { ShadowCompositeValue } from '../../../types/system-tokens'
import { prepareStep2Injection } from './inject-variables'
import type { WizardState } from '../../../types/wizard'
import { mapSystemTokenNameToFigmaPath } from './token-name-mapping'

interface FigmaImportVariable {
  type: 'color' | 'float' | 'string' | 'boolean'
  value?: string | number | boolean
  values?: Array<{ mode?: string; value: string | number | boolean | Record<string, unknown> }>
}

export interface Step2FigmaPayload {
  collectionName: string
  systemImportJson: Record<string, FigmaImportVariable>
  aliasTokens: ResolvedComponentAliasToken[]
  textStyleCalls: McpCall[]
}

function toFigmaImportVariable(name: string, variable: DesignVariableMap[string]): FigmaImportVariable | null {
  if (variable.$type === 'shadow') {
    return null
  }

  const typeMap: Record<Exclude<DesignVariableMap[string]['$type'], 'shadow'>, FigmaImportVariable['type']> = {
    color: 'color',
    number: 'float',
    string: 'string',
    boolean: 'boolean',
  }

  const value = variable.$value as string | number | boolean
  const figmaName = mapSystemTokenNameToFigmaPath(name)

  return {
    type: typeMap[variable.$type],
    value,
    values: variable.$type === 'color'
      ? [{ mode: 'Mode 1', value }]
      : undefined,
    ...(figmaName ? {} : {}),
  }
}

export function buildSystemImportJson(variables: DesignVariableMap): Record<string, FigmaImportVariable> {
  const json: Record<string, FigmaImportVariable> = {}

  for (const [name, variable] of Object.entries(variables)) {
    if (variable.$type === 'shadow') {
      Object.assign(json, toFigmaShadowImportVariables(name, variable.$value as ShadowCompositeValue))
      continue
    }

    const figmaVariable = toFigmaImportVariable(name, variable)
    if (!figmaVariable) {
      continue
    }

    const figmaName = mapSystemTokenNameToFigmaPath(name)
    json[figmaName] = figmaVariable
  }

  return json
}

function toFigmaShadowImportVariables(name: string, shadow: ShadowCompositeValue): Record<string, FigmaImportVariable> {
  return {
    [mapSystemTokenNameToFigmaPath(`${name}-offset-x`)]: { type: 'float', value: shadow.offsetX },
    [mapSystemTokenNameToFigmaPath(`${name}-offset-y`)]: { type: 'float', value: shadow.offsetY },
    [mapSystemTokenNameToFigmaPath(`${name}-blur`)]: { type: 'float', value: shadow.blur },
    [mapSystemTokenNameToFigmaPath(`${name}-spread`)]: { type: 'float', value: shadow.spread },
    [mapSystemTokenNameToFigmaPath(`${name}-color`)]: {
      type: 'color',
      value: shadow.color,
      values: [{ mode: 'Mode 1', value: shadow.color }],
    },
  }
}

function inferStyleType(name: string): string {
  const normalized = name.toLowerCase()
  if (normalized.startsWith('heading')) return 'HEADING'
  if (normalized.includes('button') || normalized.includes('label') || normalized.includes('caption') || normalized.includes('overline')) return 'LABEL'
  if (normalized.includes('body') || normalized.includes('small') || normalized.includes('subtitle')) return 'BODY_MEDIUM'
  if (normalized.includes('code')) return 'MONOSPACE'
  return 'CUSTOM'
}

function inferFontStyle(fontFamily: string, weight: number): string {
  const family = fontFamily.toLowerCase()

  if (family.includes('avenir')) {
    if (weight >= 800) return 'Black'
    if (weight >= 700) return 'Heavy'
    if (weight >= 500) return 'Medium'
    return 'Book'
  }

  if (family.includes('inter')) {
    if (weight >= 800) return 'Extra Bold'
    if (weight >= 700) return 'Bold'
    if (weight >= 600) return 'Semi Bold'
    if (weight >= 500) return 'Medium'
    return 'Regular'
  }

  if (weight >= 700) return 'Bold'
  if (weight >= 600) return 'Semi Bold'
  if (weight >= 500) return 'Medium'
  return 'Regular'
}

export function buildTextStyleCalls(textStyles: ComponentTextStyleDefinition[]): McpCall[] {
  return textStyles.map((style) => ({
    tool: 'styles.create_text_style',
    params: {
      name: style.name,
      styleType: inferStyleType(style.name),
      fontFamily: style.fontFamily,
      fontStyle: inferFontStyle(style.fontFamily, style.fontWeight),
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      lineHeight: { value: Math.round(style.fontSize * style.lineHeight), unit: 'PIXELS' },
      letterSpacing: { value: style.letterSpacing, unit: 'PIXELS' },
      textCase: toFigmaTextCase(style.textCase),
    },
  }))
}

function toFigmaTextCase(value: string | undefined): string | undefined {
  if (!value) return undefined

  switch (value.toLowerCase()) {
    case 'uppercase':
      return 'UPPER'
    case 'lowercase':
      return 'LOWER'
    case 'title':
    case 'capitalize':
      return 'TITLE'
    default:
      return value
  }
}

export function buildStep2ExecutionPlan(state: WizardState): { payload: Step2FigmaPayload; plan: ExecutionPlan } {
  const preparation = prepareStep2Injection(state)
  const collectionName = 'Schwarzgewalt Tokens'

  const payload: Step2FigmaPayload = {
    collectionName,
    systemImportJson: buildSystemImportJson(preparation.systemVariables),
    aliasTokens: preparation.aliasTokens,
    textStyleCalls: buildTextStyleCalls(preparation.textStyles),
  }

  const steps: ExecutionStep[] = [
    {
      id: 'step2-system-variables',
      stepNumber: 2,
      title: 'Inject System Variables',
      description: 'Import Step 1 system tokens into the Schwarzgewalt Tokens collection.',
      tool: 'set_variables',
      prompt: JSON.stringify(payload.systemImportJson, null, 2),
      estimatedTokens: Object.keys(payload.systemImportJson).length,
      estimatedOps: 1,
      dependencies: ['step1-generate-variables'],
      optional: false,
      enabled: true,
      mcpCalls: [{
        tool: 'variables.import_from_json',
        params: {
          collectionName,
          json: payload.systemImportJson,
        },
      }],
      acceptedTokens: Object.entries(preparation.systemVariables).map(([token, variable]) => ({
        token,
        category: variable.$extensions?.schwarzgewalt?.category ?? 'system',
        value: variable.$value as string | number,
      })),
    },
    {
      id: 'step2-component-aliases',
      stepNumber: 2,
      title: 'Create Component Alias Variables',
      description: 'Create component-scoped alias variables compiled from component anatomy definitions.',
      tool: 'script',
      prompt: JSON.stringify(payload.aliasTokens, null, 2),
      estimatedTokens: preparation.aliasTokens.length,
      estimatedOps: preparation.aliasTokens.length,
      dependencies: ['step2-system-variables'],
      optional: true,
      enabled: preparation.aliasTokens.length > 0,
      mcpCalls: [],
    },
    {
      id: 'step2-text-styles',
      stepNumber: 2,
      title: 'Create Typography System Styles',
      description: 'Create global Figma text styles from the resolved design-system typography scale.',
      tool: 'script',
      prompt: JSON.stringify(payload.textStyleCalls, null, 2),
      estimatedTokens: preparation.textStyles.length,
      estimatedOps: payload.textStyleCalls.length,
      dependencies: ['step2-system-variables', 'step2-component-aliases'],
      optional: false,
      enabled: true,
      mcpCalls: payload.textStyleCalls,
    },
  ]

  return {
    payload,
    plan: {
      steps,
      totalEstimatedTokens: steps.reduce((sum, step) => sum + step.estimatedTokens, 0),
      totalEstimatedOps: steps.reduce((sum, step) => sum + (step.estimatedOps ?? 0), 0),
    },
  }
}
