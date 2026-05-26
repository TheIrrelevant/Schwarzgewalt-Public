/**
 * @file Execute Step 2 via use_figma — variables, fonts, text styles in 3 calls
 * @module engine/step2/execute-step2
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 1 — migrate from sequential bridge calls to use_figma scripts
 */

import type { WizardState } from '../../../types/wizard'
import type { DesignVariableMap } from '../../../types/variables'
import type { ResolvedComponentAliasToken } from '../../../types/component-tokens'
import type { Step2FigmaPayload } from './build-figma-payload'
import type { McpCall } from '../../../types/execution'
import { buildStep2ExecutionPlan } from './build-figma-payload'
import { mapSystemTokenNameToFigmaPath } from './token-name-mapping'
import { makeCallUseFigma, type CallFigmaTool } from '../../figma/use-figma-runner'

interface TextStyleParams {
  name: string
  fontFamily: string
  fontStyle: string
  fontWeight?: number
  fontSize?: number
  lineHeight?: { value: number; unit: string }
  letterSpacing?: { value: number; unit: string }
  textCase?: string
  styleType?: string
}

type FontRegistry = Map<string, string[]>

export interface Step2ExecutionResult {
  importedSystemVariables: number
  injectedAliasVariables: number
  createdTextStyles: number
  failures: string[]
}

interface AliasImportEntry {
  type: string
  resolvedType: string
  aliasOf: string
  scopes: string[]
}

// ---------------------------------------------------------------------------
// Execute Step 2 — 3 use_figma calls
// ---------------------------------------------------------------------------

export async function executeStep2(
  state: WizardState,
  variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
): Promise<Step2ExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)
  const { payload } = buildStep2ExecutionPlan(state)
  const unifiedJson = buildUnifiedImportJson(payload, variables)

  // Call 1: Import all variables (system + aliases)
  const importResult = await callUseFigma(
    generateVariableImportScript(payload.collectionName, unifiedJson),
    'Import system + alias variables into Figma collection',
  ) as { created: number; aliasResolved: number; failures: string[] }

  // Call 2: Discover available fonts
  const fontData = await callUseFigma(
    generateFontDiscoveryScript(),
    'List available fonts from Figma',
  ) as Array<{ family: string; style: string }>
  const fontRegistry = buildFontRegistryFromRawData(fontData)

  // Call 3: Create all text styles with pre-computed fallback candidates
  const textStyleDefs = buildTextStyleDefsWithCandidates(payload.textStyleCalls, fontRegistry)
  const textResult = await callUseFigma(
    generateTextStyleScript(textStyleDefs),
    'Create all typography text styles',
  ) as { created: number; failures: string[] }

  return {
    importedSystemVariables: importResult.created,
    injectedAliasVariables: importResult.aliasResolved,
    createdTextStyles: textResult.created,
    failures: [
      ...(importResult.failures ?? []),
      ...(textResult.failures ?? []),
    ],
  }
}

// ---------------------------------------------------------------------------
// Execute Step 2 Alias Refresh — 1 use_figma call
// ---------------------------------------------------------------------------

export async function executeStep2AliasRefresh(
  state: WizardState,
  variables: DesignVariableMap,
  callFigmaTool: CallFigmaTool,
): Promise<Step2ExecutionResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)
  const { payload } = buildStep2ExecutionPlan(state)
  const aliasJson = buildAliasImportJson(payload.aliasTokens, variables)

  const result = await callUseFigma(
    generateAliasRefreshScript(payload.collectionName, aliasJson),
    'Refresh component alias variables',
  ) as { aliasResolved: number; failures: string[] }

  return {
    importedSystemVariables: 0,
    injectedAliasVariables: result.aliasResolved,
    createdTextStyles: 0,
    failures: result.failures ?? [],
  }
}

// ---------------------------------------------------------------------------
// Script Generators — produce JS code strings for use_figma execution
// ---------------------------------------------------------------------------

function generateVariableImportScript(
  collectionName: string,
  importJson: Record<string, unknown>,
): string {
  return `
    const data = ${JSON.stringify(importJson)};
    const collectionName = ${JSON.stringify(collectionName)};

    function parseColor(raw) {
      if (typeof raw !== 'string') return { r: 0, g: 0, b: 0 };

      // rgba(r, g, b, a) or rgb(r, g, b)
      const rgbaMatch = raw.match(/rgba?\\(([^)]+)\\)/);
      if (rgbaMatch) {
        const parts = rgbaMatch[1].split(',').map(s => parseFloat(s.trim()));
        const c = {
          r: (parts[0] || 0) / 255,
          g: (parts[1] || 0) / 255,
          b: (parts[2] || 0) / 255,
        };
        if (parts.length >= 4) c.a = parts[3];
        return c;
      }

      // Hex (3, 6, or 8 chars)
      let h = raw.replace('#', '');
      if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      if (h.length >= 6) {
        const r = parseInt(h.substring(0, 2), 16) / 255;
        const g = parseInt(h.substring(2, 4), 16) / 255;
        const b = parseInt(h.substring(4, 6), 16) / 255;
        if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
          const c = { r, g, b };
          if (h.length === 8) {
            c.a = parseInt(h.substring(6, 8), 16) / 255;
          }
          return c;
        }
      }

      return { r: 0, g: 0, b: 0 };
    }

    function resolveType(def) {
      const t = (def.resolvedType || def.type || '').toLowerCase();
      if (t === 'color') return 'COLOR';
      if (t === 'float' || t === 'number') return 'FLOAT';
      if (t === 'boolean') return 'BOOLEAN';
      return 'STRING';
    }

    function resolveValue(def, resolvedType) {
      const raw = def.value;
      if (resolvedType === 'COLOR' && typeof raw === 'string') return parseColor(raw);
      return raw;
    }

    // Find or create collection
    const allCollections = figma.variables.getLocalVariableCollections();
    let collection = allCollections.find(c => c.name === collectionName);
    if (!collection) {
      collection = figma.variables.createVariableCollection(collectionName);
    }
    const modeId = collection.modes[0].modeId;

    // Index existing variables for upsert
    const existingVars = figma.variables.getLocalVariables();
    const existingByName = {};
    for (const v of existingVars) {
      if (v.variableCollectionId === collection.id) {
        existingByName[v.name] = v;
      }
    }

    // Separate base tokens and aliases
    const baseTokens = {};
    const aliasTokens = {};
    for (const [name, def] of Object.entries(data)) {
      if (def.aliasOf) {
        aliasTokens[name] = def;
      } else {
        baseTokens[name] = def;
      }
    }

    // Recreate variable if type changed (e.g. was STRING, now should be COLOR)
    function ensureVariable(name, resolvedType) {
      let variable = existingByName[name];
      if (variable && variable.resolvedType !== resolvedType) {
        variable.remove();
        variable = null;
      }
      if (!variable) {
        variable = figma.variables.createVariable(name, collection.id, resolvedType);
        existingByName[name] = variable;
      }
      return variable;
    }

    // Pass 1: create/update base variables
    let created = 0;
    for (const [name, def] of Object.entries(baseTokens)) {
      const resolvedType = resolveType(def);
      const variable = ensureVariable(name, resolvedType);
      const value = resolveValue(def, resolvedType);
      if (value !== undefined && value !== null) {
        variable.setValueForMode(modeId, value);
      }
      if (def.scopes) variable.scopes = def.scopes;
      created++;
    }

    // Pass 2: create/update alias variables
    let aliasResolved = 0;
    const failures = [];
    for (const [name, def] of Object.entries(aliasTokens)) {
      try {
        const resolvedType = resolveType(def);
        const variable = ensureVariable(name, resolvedType);
        const target = existingByName[def.aliasOf];
        if (target) {
          const alias = figma.variables.createVariableAlias(target);
          variable.setValueForMode(modeId, alias);
          aliasResolved++;
        } else {
          failures.push(name + ': alias target "' + def.aliasOf + '" not found');
        }
        if (def.scopes) variable.scopes = def.scopes;
      } catch (e) {
        failures.push(name + ': ' + (e.message || String(e)));
      }
    }

    return json.safe({ created, aliasResolved, failures, collectionId: collection.id });
  `
}

function generateFontDiscoveryScript(): string {
  return `
    const fonts = await figma.listAvailableFontsAsync();
    const result = fonts.map(f => ({
      family: f.fontName.family,
      style: f.fontName.style,
    }));
    return json.safe(result);
  `
}

function generateTextStyleScript(
  defs: Array<{
    name: string
    fontSize: number
    lineHeight?: { value: number; unit: string }
    letterSpacing?: { value: number; unit: string }
    textCase?: string
    styleType?: string
    candidates: Array<{ family: string; style: string }>
  }>,
): string {
  return `
    const defs = ${JSON.stringify(defs)};
    let created = 0;
    const failures = [];

    for (const def of defs) {
      let success = false;
      let lastError = null;

      for (const candidate of def.candidates) {
        try {
          await figma.loadFontAsync({ family: candidate.family, style: candidate.style });
          const style = figma.createTextStyle();
          style.name = def.name;
          style.fontName = { family: candidate.family, style: candidate.style };
          style.fontSize = def.fontSize;
          if (def.lineHeight) {
            style.lineHeight = def.lineHeight;
          }
          if (def.letterSpacing) {
            style.letterSpacing = def.letterSpacing;
          }
          if (def.textCase && def.textCase !== 'ORIGINAL') {
            style.textCase = def.textCase;
          }
          created++;
          success = true;
          break;
        } catch (e) {
          lastError = e;
        }
      }

      if (!success) {
        failures.push(def.name + ': ' + (lastError?.message || 'no matching font'));
      }
    }

    return json.safe({ created, failures });
  `
}

function generateAliasRefreshScript(
  collectionName: string,
  aliasJson: Record<string, AliasImportEntry>,
): string {
  return `
    const aliasData = ${JSON.stringify(aliasJson)};
    const collectionName = ${JSON.stringify(collectionName)};

    const allCollections = figma.variables.getLocalVariableCollections();
    const collection = allCollections.find(c => c.name === collectionName);
    if (!collection) {
      return json.safe({ aliasResolved: 0, failures: ['Collection not found: ' + collectionName] });
    }
    const modeId = collection.modes[0].modeId;

    const existingVars = figma.variables.getLocalVariables();
    const varByName = {};
    for (const v of existingVars) {
      varByName[v.name] = v;
    }

    let aliasResolved = 0;
    const failures = [];

    for (const [name, def] of Object.entries(aliasData)) {
      try {
        const resolvedType = def.resolvedType === 'COLOR' ? 'COLOR'
          : def.resolvedType === 'FLOAT' ? 'FLOAT'
          : def.resolvedType === 'STRING' ? 'STRING'
          : 'BOOLEAN';

        let variable = varByName[name];
        if (!variable) {
          variable = figma.variables.createVariable(name, collection.id, resolvedType);
          varByName[name] = variable;
        }

        const target = varByName[def.aliasOf];
        if (target) {
          const alias = figma.variables.createVariableAlias(target);
          variable.setValueForMode(modeId, alias);
          aliasResolved++;
        } else {
          failures.push(name + ': alias target "' + def.aliasOf + '" not found');
        }
      } catch (e) {
        failures.push(name + ': ' + (e.message || String(e)));
      }
    }

    return json.safe({ aliasResolved, failures });
  `
}

// ---------------------------------------------------------------------------
// Font Registry — build from use_figma raw data
// ---------------------------------------------------------------------------

function buildFontRegistryFromRawData(
  fontData: Array<{ family: string; style: string }>,
): FontRegistry {
  const registry = new Map<string, Set<string>>()

  for (const font of fontData) {
    const family = typeof font.family === 'string' ? font.family.trim() : ''
    const style = typeof font.style === 'string' ? font.style.trim() : ''
    if (!family || !style) continue

    const existing = registry.get(family) ?? new Set<string>()
    existing.add(style)
    registry.set(family, existing)
  }

  return new Map(
    Array.from(registry.entries()).map(([family, styles]) => [
      family,
      Array.from(styles).sort((left, right) => left.localeCompare(right)),
    ]),
  )
}

// ---------------------------------------------------------------------------
// Text Style Definitions — pre-compute font candidates on TS side
// ---------------------------------------------------------------------------

interface TextStyleDefWithCandidates {
  name: string
  fontSize: number
  lineHeight?: { value: number; unit: string }
  letterSpacing?: { value: number; unit: string }
  textCase?: string
  styleType?: string
  candidates: Array<{ family: string; style: string }>
}

function buildTextStyleDefsWithCandidates(
  textStyleCalls: McpCall[],
  fontRegistry: FontRegistry,
): TextStyleDefWithCandidates[] {
  return textStyleCalls.map((call) => {
    const params = call.params as unknown as TextStyleParams & Record<string, unknown>
    const candidateStyles = getFontStyleCandidates(
      params.fontFamily,
      params.fontWeight,
      params.fontStyle,
      fontRegistry,
    )
    return {
      name: params.name,
      fontSize: params.fontSize ?? 16,
      lineHeight: params.lineHeight as { value: number; unit: string } | undefined,
      letterSpacing: params.letterSpacing as { value: number; unit: string } | undefined,
      textCase: params.textCase as string | undefined,
      styleType: params.styleType as string | undefined,
      candidates: candidateStyles.map((style) => ({
        family: params.fontFamily,
        style,
      })),
    }
  })
}

// ---------------------------------------------------------------------------
// Pure Computation — font matching (unchanged, exported for tests)
// ---------------------------------------------------------------------------

function toFigmaAliasTarget(tokenName: string, variables: DesignVariableMap): string {
  if (tokenName.includes('/')) return tokenName
  if (variables[tokenName]) return mapSystemTokenNameToFigmaPath(tokenName)
  return tokenName
}

function buildUnifiedImportJson(
  payload: Step2FigmaPayload,
  variables: DesignVariableMap,
): Record<string, unknown> {
  const json: Record<string, unknown> = { ...payload.systemImportJson }

  for (const alias of payload.aliasTokens) {
    const targetName = toFigmaAliasTarget(alias.aliasOf, variables)
    const entry: AliasImportEntry = {
      type: alias.resolvedType === 'COLOR' ? 'color' : alias.resolvedType === 'FLOAT' ? 'float' : 'string',
      resolvedType: alias.resolvedType,
      aliasOf: targetName,
      scopes: alias.scopes,
    }
    json[alias.name] = entry
  }

  return json
}

function buildAliasImportJson(
  aliasTokens: ResolvedComponentAliasToken[],
  variables: DesignVariableMap,
): Record<string, AliasImportEntry> {
  const json: Record<string, AliasImportEntry> = {}

  for (const alias of aliasTokens) {
    const targetName = toFigmaAliasTarget(alias.aliasOf, variables)
    json[alias.name] = {
      type: alias.resolvedType === 'COLOR' ? 'color' : alias.resolvedType === 'FLOAT' ? 'float' : 'string',
      resolvedType: alias.resolvedType,
      aliasOf: targetName,
      scopes: alias.scopes,
    }
  }

  return json
}

function normalizeFontToken(value: string): string {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, '')
}

function findAvailableStyles(fontRegistry: FontRegistry, fontFamily: string): string[] {
  const target = normalizeFontToken(fontFamily)

  for (const [family, styles] of fontRegistry.entries()) {
    if (normalizeFontToken(family) === target) {
      return styles
    }
  }

  return []
}

function inferWeightFromStyleName(style: string): number {
  const normalized = normalizeFontToken(style)

  if (normalized.includes('thin') || normalized.includes('hairline')) return 100
  if (normalized.includes('extralight') || normalized.includes('ultralight')) return 200
  if (normalized.includes('light')) return 300
  if (normalized.includes('book') || normalized.includes('regular') || normalized.includes('roman') || normalized.includes('normal')) return 400
  if (normalized.includes('medium')) return 500
  if (normalized.includes('semibold') || normalized.includes('demibold')) return 600
  if (normalized === 'bold' || normalized.endsWith('bold')) return 700
  if (normalized.includes('extrabold') || normalized.includes('ultrabold') || normalized.includes('heavy')) return 800
  if (normalized.includes('black')) return 900

  return 400
}

function uniqueFontStyles(styles: string[]): string[] {
  const deduped = new Map<string, string>()

  for (const style of styles) {
    const normalized = normalizeFontToken(style)
    if (!deduped.has(normalized)) {
      deduped.set(normalized, style)
    }
  }

  return Array.from(deduped.values())
}

function getHeuristicFontStyleCandidates(fontFamily: string, fontWeight: number | undefined, currentStyle: string): string[] {
  const family = fontFamily.toLowerCase()
  const weight = fontWeight ?? 400

  const candidates = new Set<string>([currentStyle])

  if (family.includes('inter')) {
    if (weight >= 800) {
      candidates.add('Extra Bold')
      candidates.add('Bold')
    } else if (weight >= 700) {
      candidates.add('Bold')
      candidates.add('Semi Bold')
    } else if (weight >= 600) {
      candidates.add('Semi Bold')
      candidates.add('Medium')
      candidates.add('Bold')
    } else if (weight >= 500) {
      candidates.add('Medium')
      candidates.add('Regular')
    } else {
      candidates.add('Regular')
    }
  } else if (family.includes('avenir')) {
    if (weight >= 800) {
      candidates.add('Black')
      candidates.add('Heavy')
    } else if (weight >= 700) {
      candidates.add('Heavy')
      candidates.add('Medium')
    } else if (weight >= 500) {
      candidates.add('Medium')
      candidates.add('Book')
    } else {
      candidates.add('Book')
      candidates.add('Regular')
    }
  } else {
    if (weight >= 700) {
      candidates.add('Bold')
      candidates.add('Semi Bold')
    } else if (weight >= 600) {
      candidates.add('Semi Bold')
      candidates.add('Medium')
      candidates.add('SemiBold')
    } else if (weight >= 500) {
      candidates.add('Medium')
      candidates.add('Regular')
    } else {
      candidates.add('Regular')
    }
  }

  return Array.from(candidates)
}

export function getFontStyleCandidates(
  fontFamily: string,
  fontWeight: number | undefined,
  currentStyle: string,
  fontRegistry: FontRegistry = new Map(),
): string[] {
  const heuristicCandidates = getHeuristicFontStyleCandidates(fontFamily, fontWeight, currentStyle)
  const availableStyles = findAvailableStyles(fontRegistry, fontFamily)

  if (availableStyles.length === 0) {
    return heuristicCandidates
  }

  const byNormalizedName = new Map<string, string>()
  for (const style of availableStyles) {
    byNormalizedName.set(normalizeFontToken(style), style)
  }

  const matchedCandidates = heuristicCandidates
    .map((candidate) => byNormalizedName.get(normalizeFontToken(candidate)))
    .filter((candidate): candidate is string => Boolean(candidate))

  const desiredWeight = fontWeight ?? inferWeightFromStyleName(currentStyle)
  const rankedAvailableStyles = [...availableStyles].sort((left, right) => {
    const leftExact = normalizeFontToken(left) === normalizeFontToken(currentStyle) ? 0 : 1
    const rightExact = normalizeFontToken(right) === normalizeFontToken(currentStyle) ? 0 : 1
    if (leftExact !== rightExact) {
      return leftExact - rightExact
    }

    const leftDiff = Math.abs(inferWeightFromStyleName(left) - desiredWeight)
    const rightDiff = Math.abs(inferWeightFromStyleName(right) - desiredWeight)
    if (leftDiff !== rightDiff) {
      return leftDiff - rightDiff
    }

    return left.localeCompare(right)
  })

  return uniqueFontStyles([...matchedCandidates, ...rankedAvailableStyles, ...heuristicCandidates])
}
