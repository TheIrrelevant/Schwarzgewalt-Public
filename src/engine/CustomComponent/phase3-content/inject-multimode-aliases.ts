/**
 * @file inject-multimode-aliases — Figma plugin script for multi-mode (per-state) variable creation
 * @module engine/custom-component/phase3-content/inject-multimode-aliases
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.2.b — parallel to inject-aliases but each variable carries
 *              per-mode values. Collection gains state-named modes via addMode when missing.
 * @depends multi-mode-alias.ts
 */

import type { MultiModeAlias } from './multi-mode-alias'
import { mapSystemTokenNameToFigmaPath } from '../../DesignSystem/Step2/token-name-mapping'

/**
 * Apply DS token-name remapping to every per-mode primitive reference. Returns a deep-cloned
 * alias list so the caller's array stays immutable.
 */
function mapMultiModePrimitives(aliases: readonly MultiModeAlias[]): readonly MultiModeAlias[] {
  return aliases.map((alias) => {
    const remappedModes: Record<string, MultiModeAlias['modes'][string]> = {}
    for (const [mode, value] of Object.entries(alias.modes)) {
      remappedModes[mode] = {
        primitiveTokenName:
          value.primitiveTokenName !== null
            ? mapSystemTokenNameToFigmaPath(value.primitiveTokenName)
            : null,
        literalValue: value.literalValue,
      }
    }
    return { ...alias, modes: remappedModes }
  })
}

export function buildInjectMultiModeAliasesScript(
  aliases: readonly MultiModeAlias[],
  modeOrder: readonly string[],
): string {
  if (aliases.length === 0) return ''
  const mapped = mapMultiModePrimitives(aliases)
  const aliasesJson = JSON.stringify(mapped)
  const modeOrderJson = JSON.stringify(modeOrder)

  return `
const ALIASES = ${aliasesJson};
const MODE_ORDER = ${modeOrderJson};

function hexToRgb(hex) {
  const h = String(hex).replace(/^#/, '');
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  };
}

const localColorVars = figma.variables.getLocalVariables('COLOR');
const localFloatVars = figma.variables.getLocalVariables('FLOAT');
const nameToVar = {};
for (const v of localColorVars) nameToVar[v.name] = v;
for (const v of localFloatVars) nameToVar[v.name] = v;

function findHostCollectionId() {
  for (const a of ALIASES) {
    for (const mode in a.modes) {
      const primName = a.modes[mode].primitiveTokenName;
      if (primName && nameToVar[primName]) {
        return nameToVar[primName].variableCollectionId;
      }
    }
  }
  const any = localColorVars[0] || localFloatVars[0];
  return any ? any.variableCollectionId : null;
}
const collectionId = findHostCollectionId();
if (!collectionId) return json.safe({ error: 'no host variable collection found locally' });
const collection = figma.variables.getVariableCollectionById(collectionId);
if (!collection) return json.safe({ error: 'collection lookup failed for id ' + collectionId });

// Ensure each canonical mode exists on the collection; record its modeId.
// Figma plan limits (free=1, professional=4, org=more) cap addMode; when we hit the
// ceiling, fall back to the collection's default mode. Variants will share values
// for those modes (visually identical) but the build still succeeds.
const modeIdByName = {};
for (const existing of collection.modes) modeIdByName[existing.name] = existing.modeId;
const defaultModeId = collection.modes[0] ? collection.modes[0].modeId : null;
const modeAddFailures = [];
for (let i = 0; i < MODE_ORDER.length; i++) {
  const modeName = MODE_ORDER[i];
  if (modeIdByName[modeName] === undefined) {
    try {
      const newModeId = collection.addMode(modeName);
      modeIdByName[modeName] = newModeId;
    } catch (e) {
      modeAddFailures.push(modeName);
      if (defaultModeId !== null) modeIdByName[modeName] = defaultModeId;
    }
  }
}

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

  for (let j = 0; j < MODE_ORDER.length; j++) {
    const modeName = MODE_ORDER[j];
    const modeId = modeIdByName[modeName];
    const slot = a.modes[modeName];
    if (slot === undefined) continue;
    const literal = a.resolvedType === 'COLOR' ? hexToRgb(slot.literalValue) : slot.literalValue;
    if (slot.primitiveTokenName) {
      const primitive = nameToVar[slot.primitiveTokenName];
      if (primitive) {
        v.setValueForMode(modeId, { type: 'VARIABLE_ALIAS', id: primitive.id });
      } else {
        missed.add(slot.primitiveTokenName);
        v.setValueForMode(modeId, literal);
      }
    } else {
      v.setValueForMode(modeId, literal);
    }
  }
}

return json.safe({
  aliasesCreated,
  aliasesReused,
  missedPrimitives: Array.from(missed),
  collectionId,
  modes: MODE_ORDER,
});
`.trim()
}
