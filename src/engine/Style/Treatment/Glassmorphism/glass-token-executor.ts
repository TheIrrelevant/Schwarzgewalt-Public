/**
 * @file Glassmorphism token executor -- reads v5 token JSON and injects into Figma
 * @module engine/Style/Treatment/Glassmorphism/glass-token-executor
 * @category engine
 * @depends Library/Style/glassmorphism/glassmorphism-tokens.json
 * @depends engine/figma/use-figma-runner
 * @description
 *   Reads `Library/Style/glassmorphism/glassmorphism-tokens.json` (schema v5) and emits a
 *   three-layer variable tree into Figma:
 *
 *   Layer 1 -- raw primitives under `Glassmorphism/Glass/*` and `Glassmorphism/Texture/*`
 *     (per-field step grids for glass numerics, sparse arrays for texture radii/noises,
 *      8 cardinal directions for Angle).
 *
 *   Layer 2 -- elevation aliases under `Glassmorphism/Elevation/{inner|drop}-elevation/elevation-N/{field}`
 *     -- 6 tiers x 5 fields x 2 (inner+drop) = 60 alias variables. Each binds value=value to the
 *     existing design-system `elevation/N/{field}` variable.
 *
 *   Layer 3 -- sub-preset aliases under `Glassmorphism/{Family}/{size}/{group}/{field}` -- per
 *     (family, size) cell, a full 19-field manifest (7 glass + 2 texture + 5 inner-shadow +
 *     5 drop-shadow). Each binds value=value to a Layer 1 raw primitive or Layer 2 elevation alias.
 *
 *   Plus static tokens (Layer 0) -- COLOR/FLOAT primitives declared directly in JSON (e.g. the
 *   Glassmorphism/color fill token).
 *
 *   Injection passes inside the Figma script (single use_figma call):
 *     Pass 0 -- stale-purge any existing `glassmorphism/*` or `Glassmorphism/*` not in the new payload.
 *     Pass 1 -- create/update FLOAT and COLOR raw primitives.
 *     Pass 2 -- resolve and create/update alias variables (elevation + sub-preset). Alias target
 *               must exist; Layer 2 may target either Layer 1 OR existing design-system tokens.
 *
 *   Idempotent on rerun. Failures returned as a per-name list.
 */

import tokenJson from '../../../../../Library/Style/glassmorphism/glassmorphism-tokens.json'
import type { CallUseFigma } from '../../../figma/use-figma-runner'


// ---------------------------------------------------------------------------
// JSON schema types (mirror Library/Style/glassmorphism/glassmorphism-tokens.json v5)
// ---------------------------------------------------------------------------

interface ColorValue {
  readonly r: number
  readonly g: number
  readonly b: number
  readonly a?: number
}

interface StaticFloatTokenJson {
  readonly name: string
  readonly type: 'FLOAT'
  readonly value: number
}

interface StaticColorTokenJson {
  readonly name: string
  readonly type: 'COLOR'
  readonly value: ColorValue
}

type StaticTokenJson = StaticFloatTokenJson | StaticColorTokenJson

interface ScaleSpec {
  readonly min: number
  readonly max: number
  readonly step: number
}

interface FamilyGlassJson {
  readonly refraction: number
  readonly dispersion: number
  readonly splay: number
  readonly depth: number
  readonly frost: number
}

interface FamilySizeTextureJson {
  readonly radius: number
  readonly noise: number
}

interface FamilySizeJson {
  readonly texture: FamilySizeTextureJson
  readonly innerShadowTier: number
  readonly dropShadowTier: number
}

interface FamilyJson {
  readonly character: string
  readonly defaultAngle: string
  readonly defaultIntensity: number
  readonly glass: FamilyGlassJson
  readonly sizes: Readonly<Record<string, FamilySizeJson>>
}

interface ColorScaleSpec {
  readonly name: string
  readonly min: number
  readonly max: number
  readonly step: number
  readonly rgb: { readonly r: number; readonly g: number; readonly b: number }
}

interface GlassmorphismTokenJson {
  readonly _metadata: {
    readonly type: string
    readonly description: string
    readonly treatment: 'glassmorphism'
    readonly schemaVersion: 5
  }
  readonly scales: Readonly<Record<string, ScaleSpec>>
  readonly colorScale?: ColorScaleSpec
  readonly angles: Readonly<Record<string, number>>
  readonly texture: {
    readonly radii: readonly number[]
    readonly noises: readonly number[]
  }
  readonly elevationTiers: readonly number[]
  readonly elevationFields: readonly string[]
  readonly staticTokens: readonly StaticTokenJson[]
  readonly families: Readonly<Record<string, FamilyJson>>
}


// ---------------------------------------------------------------------------
// Public result type
// ---------------------------------------------------------------------------

export interface GlassTokenExecuteResult {
  readonly floatInjected: number
  readonly colorInjected: number
  readonly aliasInjected: number
  readonly stalePurged: number
  readonly failures: readonly string[]
}


// ---------------------------------------------------------------------------
// Path builders (pure)
// ---------------------------------------------------------------------------

const SCALE_FIELDS_GLASS = ['intensity', 'refraction', 'dispersion', 'splay', 'depth', 'frost'] as const
const GLASS_SUB_PRESET_FIELDS = [
  'intensity',
  'refraction',
  'dispersion',
  'splay',
  'depth',
  'frost',
  'Angle',
] as const
const SHADOW_FIELDS = ['color', 'offset-x', 'offset-y', 'blur', 'spread'] as const

function rawGlassPath(field: string, value: number): string {
  return `Glassmorphism/Glass/${field}/${field}-${formatScaleValue(value)}`
}

function rawAnglePath(angleName: string): string {
  return `Glassmorphism/Glass/Angle/${angleName}`
}

function rawTextureRadiusPath(value: number): string {
  return `Glassmorphism/Texture/Radius/radius-${formatScaleValue(value)}`
}

function rawTextureNoisePath(value: number): string {
  return `Glassmorphism/Texture/Noise/noise-${formatScaleValue(value)}`
}

function elevationAliasPath(kind: 'inner' | 'drop', tier: number, field: string): string {
  return `Glassmorphism/Elevation/${kind}-elevation/elevation-${tier}/${field}`
}

function subPresetGlassPath(family: string, size: string, field: string): string {
  return `Glassmorphism/${family}/${size}/glass/${field}`
}

function subPresetTexturePath(family: string, size: string, field: 'Radius' | 'Noise'): string {
  return `Glassmorphism/${family}/${size}/texture/${field}`
}

function subPresetShadowPath(family: string, size: string, kind: 'inner-shadow' | 'drop-shadow', field: string): string {
  return `Glassmorphism/${family}/${size}/${kind}/${field}`
}

function existingElevationPath(tier: number, field: string): string {
  return `elevation/${tier}/${field}`
}

function formatScaleValue(value: number): string {
  // Figma rejects '.' in variable names; substitute '_' for fractional values
  // (e.g. 0.5 -> "0_5", 1 -> "1"). Underscore form is reversible and human-readable.
  if (Number.isInteger(value)) return String(value)
  return String(value).replace('.', '_')
}


// ---------------------------------------------------------------------------
// Payload flattening (pure)
// ---------------------------------------------------------------------------

interface FloatPayload {
  readonly name: string
  readonly value: number
}

interface ColorPayload {
  readonly name: string
  readonly value: ColorValue
}

interface AliasPayload {
  readonly name: string
  readonly aliasOf: string
  readonly varType: 'FLOAT' | 'COLOR'
}

function expandScale(spec: ScaleSpec): readonly number[] {
  const steps: number[] = []
  // Use integer counter to avoid floating-point drift on step = 0.5 / 0.1 etc.
  const stepsPerUnit = Math.round(1 / spec.step) || 1
  const minScaled = Math.round(spec.min * stepsPerUnit)
  const maxScaled = Math.round(spec.max * stepsPerUnit)
  for (let i = minScaled; i <= maxScaled; i++) {
    if (spec.step >= 1) {
      // Integer step: increment by step directly to avoid the per-unit oversample loop.
      if ((i - minScaled) % Math.round(spec.step * stepsPerUnit) !== 0) continue
    }
    steps.push(i / stepsPerUnit)
  }
  return steps
}

function flattenFloats(tokens: GlassmorphismTokenJson): readonly FloatPayload[] {
  const out: FloatPayload[] = []

  // Static FLOAT primitives
  for (const t of tokens.staticTokens) {
    if (t.type === 'FLOAT') out.push({ name: t.name, value: t.value })
  }

  // Glass field scales
  for (const field of SCALE_FIELDS_GLASS) {
    const spec = tokens.scales[field]
    if (!spec) continue
    for (const v of expandScale(spec)) {
      out.push({ name: rawGlassPath(field, v), value: v })
    }
  }

  // Angles
  for (const [name, deg] of Object.entries(tokens.angles)) {
    out.push({ name: rawAnglePath(name), value: deg })
  }

  // Texture radii (sparse)
  for (const r of tokens.texture.radii) {
    out.push({ name: rawTextureRadiusPath(r), value: r })
  }
  // Texture noises (sparse)
  for (const n of tokens.texture.noises) {
    out.push({ name: rawTextureNoisePath(n), value: n })
  }

  return out
}

function flattenColors(tokens: GlassmorphismTokenJson): readonly ColorPayload[] {
  const out: ColorPayload[] = tokens.staticTokens
    .filter((t): t is StaticColorTokenJson => t.type === 'COLOR')
    .map((t) => ({ name: t.name, value: t.value }))

  if (tokens.colorScale) {
    const cs = tokens.colorScale
    const stepsPerUnit = Math.round(1 / cs.step) || 1
    const lo = Math.round(cs.min * stepsPerUnit)
    const hi = Math.round(cs.max * stepsPerUnit)
    const stepUnits = Math.round(cs.step * stepsPerUnit)
    for (let i = lo; i <= hi; i += stepUnits) {
      const n = i / stepsPerUnit
      out.push({
        name: `Glassmorphism/Color/${cs.name}-${formatScaleValue(n)}`,
        value: { r: cs.rgb.r, g: cs.rgb.g, b: cs.rgb.b, a: n / 100 },
      })
    }
  }

  return out
}

function flattenAliases(tokens: GlassmorphismTokenJson): readonly AliasPayload[] {
  const out: AliasPayload[] = []

  // Layer 2 -- elevation per-field aliases (Glassmorphism/Elevation/...) -> existing elevation/{N}/{field}
  for (const kind of ['inner', 'drop'] as const) {
    for (const tier of tokens.elevationTiers) {
      for (const field of tokens.elevationFields) {
        out.push({
          name: elevationAliasPath(kind, tier, field),
          aliasOf: existingElevationPath(tier, field),
          varType: field === 'color' ? 'COLOR' : 'FLOAT',
        })
      }
    }
  }

  // Layer 3 -- sub-preset aliases (Glassmorphism/{Family}/{size}/...)
  for (const [familyName, family] of Object.entries(tokens.families)) {
    for (const [sizeName, sizeEntry] of Object.entries(family.sizes)) {
      // glass fields: intensity, refraction, dispersion, splay, depth, frost, Angle
      for (const field of GLASS_SUB_PRESET_FIELDS) {
        let targetPath: string
        if (field === 'intensity') {
          targetPath = rawGlassPath('intensity', family.defaultIntensity)
        } else if (field === 'Angle') {
          targetPath = rawAnglePath(family.defaultAngle)
        } else {
          targetPath = rawGlassPath(field, family.glass[field])
        }
        out.push({
          name: subPresetGlassPath(familyName, sizeName, field),
          aliasOf: targetPath,
          varType: 'FLOAT',
        })
      }
      // texture: Radius, Noise
      out.push({
        name: subPresetTexturePath(familyName, sizeName, 'Radius'),
        aliasOf: rawTextureRadiusPath(sizeEntry.texture.radius),
        varType: 'FLOAT',
      })
      out.push({
        name: subPresetTexturePath(familyName, sizeName, 'Noise'),
        aliasOf: rawTextureNoisePath(sizeEntry.texture.noise),
        varType: 'FLOAT',
      })
      // inner-shadow: 5 fields -> Glassmorphism/Elevation/inner-elevation/elevation-{tier}/{field}
      for (const field of SHADOW_FIELDS) {
        out.push({
          name: subPresetShadowPath(familyName, sizeName, 'inner-shadow', field),
          aliasOf: elevationAliasPath('inner', sizeEntry.innerShadowTier, field),
          varType: field === 'color' ? 'COLOR' : 'FLOAT',
        })
      }
      // drop-shadow: 5 fields -> Glassmorphism/Elevation/drop-elevation/elevation-{tier}/{field}
      for (const field of SHADOW_FIELDS) {
        out.push({
          name: subPresetShadowPath(familyName, sizeName, 'drop-shadow', field),
          aliasOf: elevationAliasPath('drop', sizeEntry.dropShadowTier, field),
          varType: field === 'color' ? 'COLOR' : 'FLOAT',
        })
      }
    }
  }

  return out
}


// ---------------------------------------------------------------------------
// Figma script generator
// ---------------------------------------------------------------------------

const EFFECT_FLOAT_SCOPE = ['EFFECT_FLOAT'] as const

function generateInjectScript(
  floats: readonly FloatPayload[],
  colors: readonly ColorPayload[],
  aliases: readonly AliasPayload[],
  collectionName: string,
): string {
  return `
    const floats = ${JSON.stringify(floats)};
    const colors = ${JSON.stringify(colors)};
    const aliases = ${JSON.stringify(aliases)};
    const collectionName = ${JSON.stringify(collectionName)};
    const floatScope = ${JSON.stringify([...EFFECT_FLOAT_SCOPE])};

    const collections = figma.variables.getLocalVariableCollections();
    let collection = collections.find(c => c.name === collectionName);
    if (!collection) {
      collection = figma.variables.createVariableCollection(collectionName);
    }
    const modeId = collection.modes[0].modeId;

    const existing = figma.variables.getLocalVariables();
    const byName = {};
    for (const v of existing) byName[v.name] = v;

    let floatInjected = 0, floatUpdated = 0;
    let colorInjected = 0, colorUpdated = 0;
    let aliasInjected = 0, aliasUpdated = 0;
    let stalePurged = 0;
    const errors = [];

    // Pass 0: purge stale tokens under any glassmorphism/* or Glassmorphism/* prefix
    // that are NOT in the desired set. This also clears the obsolete v4 lowercase tree.
    const desired = {};
    for (const e of floats) desired[e.name] = true;
    for (const e of colors) desired[e.name] = true;
    for (const e of aliases) desired[e.name] = true;
    const stale = [];
    for (const name of Object.keys(byName)) {
      const v = byName[name];
      if (v.variableCollectionId !== collection.id) continue;
      const lower = name.toLowerCase();
      if (lower.indexOf('glassmorphism/') === 0 && !desired[name]) stale.push(name);
    }
    for (const name of stale) {
      try {
        byName[name].remove();
        delete byName[name];
        stalePurged++;
      } catch (e) {
        errors.push('purge:' + name + ': ' + (e.message || String(e)));
      }
    }

    // Pass 1: FLOAT primitives
    for (const entry of floats) {
      try {
        let v = byName[entry.name];
        if (v) {
          floatUpdated++;
        } else {
          v = figma.variables.createVariable(entry.name, collection, 'FLOAT');
          v.scopes = floatScope;
          byName[entry.name] = v;
          floatInjected++;
        }
        v.setValueForMode(modeId, Number(entry.value));
      } catch (e) {
        errors.push('float:' + entry.name + ': ' + (e.message || String(e)));
      }
    }

    // Pass 1b: COLOR primitives
    for (const entry of colors) {
      try {
        let v = byName[entry.name];
        if (v) {
          colorUpdated++;
        } else {
          v = figma.variables.createVariable(entry.name, collection, 'COLOR');
          byName[entry.name] = v;
          colorInjected++;
        }
        const c = entry.value;
        v.setValueForMode(modeId, {
          r: Number(c.r),
          g: Number(c.g),
          b: Number(c.b),
          a: c.a == null ? 1 : Number(c.a),
        });
      } catch (e) {
        errors.push('color:' + entry.name + ': ' + (e.message || String(e)));
      }
    }

    // Pass 2: alias variables (elevation + sub-presets)
    for (const entry of aliases) {
      try {
        const target = byName[entry.aliasOf];
        if (!target) {
          errors.push('alias:' + entry.name + ': missing target ' + entry.aliasOf);
          continue;
        }
        let v = byName[entry.name];
        if (v) {
          aliasUpdated++;
        } else {
          v = figma.variables.createVariable(entry.name, collection, entry.varType);
          if (entry.varType === 'FLOAT') v.scopes = floatScope;
          byName[entry.name] = v;
          aliasInjected++;
        }
        const aliasRef = figma.variables.createVariableAlias(target);
        v.setValueForMode(modeId, aliasRef);
      } catch (e) {
        errors.push('alias:' + entry.name + ': ' + (e.message || String(e)));
      }
    }

    return json.safe({
      floatInjected: floatInjected,
      floatUpdated: floatUpdated,
      colorInjected: colorInjected,
      colorUpdated: colorUpdated,
      aliasInjected: aliasInjected,
      aliasUpdated: aliasUpdated,
      stalePurged: stalePurged,
      errors: errors,
    });
  `
}


// ---------------------------------------------------------------------------
// Main entry
// ---------------------------------------------------------------------------

/**
 * Loads the v5 glassmorphism token JSON and injects the full three-layer variable tree into
 * Figma via a single use_figma call. Returns counts of injected/updated tokens plus per-token
 * failure messages.
 *
 * @param callUseFigma - Figma runtime caller from the engine's figma module.
 * @param collectionName - Target Figma VariableCollection name. Created if missing.
 */
export async function executeGlassmorphismTokens(
  callUseFigma: CallUseFigma,
  collectionName = 'Schwarzgewalt Tokens',
): Promise<GlassTokenExecuteResult> {
  const tokens = tokenJson as unknown as GlassmorphismTokenJson

  const floats = flattenFloats(tokens)
  const colors = flattenColors(tokens)
  const aliases = flattenAliases(tokens)

  try {
    const code = generateInjectScript(floats, colors, aliases, collectionName)
    const result = (await callUseFigma(code, 'Inject glassmorphism tokens (v5)')) as {
      floatInjected: number
      floatUpdated: number
      colorInjected: number
      colorUpdated: number
      aliasInjected: number
      aliasUpdated: number
      stalePurged: number
      errors: string[]
    }

    return {
      floatInjected: result.floatInjected + result.floatUpdated,
      colorInjected: result.colorInjected + result.colorUpdated,
      aliasInjected: result.aliasInjected + result.aliasUpdated,
      stalePurged: result.stalePurged,
      failures: result.errors.slice(0, 50),
    }
  } catch (err) {
    return {
      floatInjected: 0,
      colorInjected: 0,
      aliasInjected: 0,
      stalePurged: 0,
      failures: [err instanceof Error ? err.message : String(err)],
    }
  }
}


// ---------------------------------------------------------------------------
// Re-exports
// ---------------------------------------------------------------------------

export const glassmorphismTokenManifest = tokenJson as unknown as GlassmorphismTokenJson
