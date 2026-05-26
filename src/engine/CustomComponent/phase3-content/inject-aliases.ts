/**
 * @file inject-aliases — Figma plugin script (string) that materialises the alias list as local
 *       variables under `CustomComponents/<componentName>/<Category>/<name>`. Each alias either
 *       resolves to a DS primitive via VARIABLE_ALIAS (when snap accepted) or to a literal value
 *       (raw hex / px) when no primitive matched. Re-runs update the alias's target in place so
 *       existing component bindings propagate the new visual without orphaning.
 * @module engine/custom-component/phase3-content/inject-aliases
 * @category engine
 * @last-updated 2026-05-13T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 — selector-grouped alias injection (replaces hex-keyed adapt-ds aliasing)
 */

import type { AliasEntry } from './alias-builder'
import { mapSystemTokenNameToFigmaPath } from '../../DesignSystem/Step2/token-name-mapping'

export interface InjectAliasesResult {
  readonly aliasesCreated: readonly string[]
  readonly aliasesReused: readonly string[]
  /** Primitive token names referenced by aliases but missing from the local Figma collection. */
  readonly missedPrimitives: readonly string[]
  readonly collectionId: string | null
}

/** Apply DS-token name mapping to alias primitive references before script serialisation. */
function mapAliasPrimitives(aliases: readonly AliasEntry[]): readonly AliasEntry[] {
  return aliases.map((a) => ({
    ...a,
    primitiveTokenName:
      a.primitiveTokenName !== null ? mapSystemTokenNameToFigmaPath(a.primitiveTokenName) : null,
  }))
}

export function buildInjectAliasesScript(aliases: readonly AliasEntry[]): string {
  const mapped = mapAliasPrimitives(aliases)
  const aliasesJson = JSON.stringify(mapped)

  return `
const ALIASES = ${aliasesJson};

function hexToRgb(hex) {
  const h = String(hex).replace(/^#/, '');
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  };
}

// Sync API only — Kraftwerk use_figma cannot await Promises returned by the script.
const localColorVars = figma.variables.getLocalVariables('COLOR');
const localFloatVars = figma.variables.getLocalVariables('FLOAT');
const nameToVar = {};
for (const v of localColorVars) nameToVar[v.name] = v;
for (const v of localFloatVars) nameToVar[v.name] = v;

// Host collection: prefer the collection of any referenced primitive; else first local collection.
function findHostCollectionId() {
  for (const a of ALIASES) {
    if (a.primitiveTokenName && nameToVar[a.primitiveTokenName]) {
      return nameToVar[a.primitiveTokenName].variableCollectionId;
    }
  }
  const any = localColorVars[0] || localFloatVars[0];
  return any ? any.variableCollectionId : null;
}
const collectionId = findHostCollectionId();
if (!collectionId) return json.safe({ error: 'no host variable collection found locally' });
const collection = figma.variables.getVariableCollectionById(collectionId);
if (!collection) return json.safe({ error: 'collection lookup failed for id ' + collectionId });
const modes = collection.modes;

const aliasesCreated = [];
const aliasesReused = [];
const missed = new Set();

for (const a of ALIASES) {
  let v = nameToVar[a.figmaPath];
  if (v) {
    aliasesReused.push(a.figmaPath);
  } else {
    v = figma.variables.createVariable(a.figmaPath, collection, a.resolvedType);
    aliasesCreated.push(a.figmaPath);
    nameToVar[a.figmaPath] = v;
  }

  const literal = a.resolvedType === 'COLOR' ? hexToRgb(a.literalValue) : a.literalValue;

  for (const mode of modes) {
    if (a.primitiveTokenName) {
      const primitive = nameToVar[a.primitiveTokenName];
      if (primitive) {
        v.setValueForMode(mode.modeId, { type: 'VARIABLE_ALIAS', id: primitive.id });
      } else {
        missed.add(a.primitiveTokenName);
        v.setValueForMode(mode.modeId, literal);
      }
    } else {
      v.setValueForMode(mode.modeId, literal);
    }
  }
}

return json.safe({
  aliasesCreated,
  aliasesReused,
  missedPrimitives: Array.from(missed),
  collectionId,
});
`.trim()
}
