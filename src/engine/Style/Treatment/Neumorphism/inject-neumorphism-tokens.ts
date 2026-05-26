/**
 * @file Injects neumorphism tokens into Figma via single use_figma call
 * @module engine/Style/Treatment/Neumorphism/inject-neumorphism-tokens
 * @category engine
 * @depends engine/Style/Treatment/Neumorphism/neumorphism-token-builder
 * @depends engine/figma/use-figma-runner
 * @description
 *   Reads the generated NeumorphismTokenSet (all intensity levels) and injects
 *   into Figma via a single use_figma script execution.
 *   Token paths: neumorphism/i{N}/material/*, neumorphism/i{N}/{mode}/depth-{D}/layer-{L}/{prop}
 * @last-updated 2026-04-17T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change migrated from callFigmaTool('variables.import_from_json') to single use_figma call
 */

import type { NeumorphismTokenSet } from './neumorphism-token-builder'
import type { CallUseFigma } from '../../../figma/use-figma-runner'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface FigmaImportEntry {
  readonly type: 'color' | 'float'
  readonly value: string | number
  readonly scopes: readonly string[]
}

export interface InjectResult {
  readonly injected: number
  readonly failures: string[]
}

// ---------------------------------------------------------------------------
// RGBA parser
// ---------------------------------------------------------------------------

function parseRgba(rgba: string): string {
  const match = rgba.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/)
  if (!match) return '#000000FF'

  const r = parseInt(match[1], 10)
  const g = parseInt(match[2], 10)
  const b = parseInt(match[3], 10)
  const a = parseFloat(match[4])

  const toHex = (c: number): string => {
    const h = Math.min(255, Math.max(0, c)).toString(16)
    return h.length === 1 ? `0${h}` : h
  }

  return `#${toHex(r)}${toHex(g)}${toHex(b)}${toHex(Math.round(a * 255))}`
}

// ---------------------------------------------------------------------------
// Payload builder (pure computation)
// ---------------------------------------------------------------------------

function buildPayload(tokens: NeumorphismTokenSet): Record<string, FigmaImportEntry> {
  const entries: Record<string, FigmaImportEntry> = {}

  for (const [intensityKey, intensityTokens] of Object.entries(tokens.intensities)) {
    const prefix = `neumorphism/${intensityKey}`

    for (const [key, value] of Object.entries(intensityTokens.material)) {
      entries[`${prefix}/material/${key}`] = {
        type: 'color',
        value,
        scopes: ['ALL_FILLS'],
      }
    }

    for (const mode of ['raised', 'inset'] as const) {
      const modeTokens = intensityTokens[mode]
      for (const [depthKey, layers] of Object.entries(modeTokens)) {
        for (const [layerKey, layerData] of Object.entries(layers as Record<string, { color: string; 'offset-x': number; 'offset-y': number; blur: number }>)) {
          const layerPrefix = `${prefix}/${mode}/${depthKey}/${layerKey}`

          entries[`${layerPrefix}/color`] = {
            type: 'color',
            value: parseRgba(layerData.color),
            scopes: ['EFFECT_COLOR'],
          }
          entries[`${layerPrefix}/offset-x`] = {
            type: 'float',
            value: layerData['offset-x'],
            scopes: ['EFFECT_FLOAT'],
          }
          entries[`${layerPrefix}/offset-y`] = {
            type: 'float',
            value: layerData['offset-y'],
            scopes: ['EFFECT_FLOAT'],
          }
          entries[`${layerPrefix}/blur`] = {
            type: 'float',
            value: layerData.blur,
            scopes: ['EFFECT_FLOAT'],
          }
        }
      }
    }
  }

  return entries
}

// ---------------------------------------------------------------------------
// Script generator
// ---------------------------------------------------------------------------

function generateInjectScript(
  payload: Record<string, FigmaImportEntry>,
  collectionName: string,
): string {
  return `
    const entries = ${JSON.stringify(payload)};
    const collectionName = ${JSON.stringify(collectionName)};

    const collections = figma.variables.getLocalVariableCollections();
    let collection = collections.find(c => c.name === collectionName);
    if (!collection) {
      collection = figma.variables.createVariableCollection(collectionName);
      collection.name = collectionName;
    }

    const modeId = collection.modes[0].modeId;

    // Build existing variable lookup by name within this collection
    const existingVars = figma.variables.getLocalVariables();
    const existingByName = {};
    for (const v of existingVars) {
      if (v.variableCollectionId === collection.id) {
        existingByName[v.name] = v;
      }
    }

    function hexToFigmaColor(hex) {
      const clean = hex.replace('#', '');
      const r = parseInt(clean.substring(0, 2), 16) / 255;
      const g = parseInt(clean.substring(2, 4), 16) / 255;
      const b = parseInt(clean.substring(4, 6), 16) / 255;
      let a = 1;
      if (clean.length === 8) {
        a = parseInt(clean.substring(6, 8), 16) / 255;
      }
      return { r, g, b, a };
    }

    let injected = 0;
    let updated = 0;
    const errors = [];

    for (const [path, def] of Object.entries(entries)) {
      try {
        const resolvedType = def.type === 'color' ? 'COLOR' : 'FLOAT';
        let variable = existingByName[path];

        if (variable) {
          updated++;
        } else {
          variable = figma.variables.createVariable(path, collection, resolvedType);
          if (def.scopes) {
            variable.scopes = [...def.scopes];
          }
          injected++;
        }

        if (resolvedType === 'COLOR') {
          variable.setValueForMode(modeId, hexToFigmaColor(String(def.value)));
        } else {
          variable.setValueForMode(modeId, Number(def.value));
        }
      } catch (e) {
        errors.push(path + ': ' + (e.message || String(e)));
      }
    }

    return json.safe({ injected, updated, errors });
  `
}

// ---------------------------------------------------------------------------
// Main inject function
// ---------------------------------------------------------------------------

export async function injectNeumorphismTokens(
  tokens: NeumorphismTokenSet,
  collectionName: string,
  callUseFigma: CallUseFigma,
): Promise<InjectResult> {
  const failures: string[] = []
  const payload = buildPayload(tokens)

  try {
    const code = generateInjectScript(payload, collectionName)
    const result = await callUseFigma(code, 'Inject neumorphism tokens') as {
      injected: number
      updated: number
      errors: string[]
    }

    if (result.errors.length > 0) {
      failures.push(...result.errors.slice(0, 10))
    }

    return { injected: result.injected + result.updated, failures }
  } catch (err) {
    failures.push(err instanceof Error ? err.message : String(err))
    return { injected: 0, failures }
  }
}
