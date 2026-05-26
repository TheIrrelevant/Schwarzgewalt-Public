/**
 * @file Neumorphism token builder -- generates shadow tokens for ALL intensity levels
 * @module engine/Style/Treatment/Neumorphism/neumorphism-token-builder
 * @category engine
 * @description
 *   Generates neumorphism tokens for every intensity level (0, 6, 10, 14, 18).
 *   Token path: neumorphism/i{N}/{mode}/depth-{D}/layer-{L}/{property}
 *   Recipe selects the intensity per component via surfaceRole.
 *
 *   Per intensity: 2 modes x 4 depths x 6 layers x 4 props = 192 tokens
 *   5 intensities x 192 = 960 shadow tokens + 5 material sets (25) = 985 total
 */


// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const INTENSITY_LEVELS = [0, 6, 10, 14, 18] as const
export type IntensityLevel = typeof INTENSITY_LEVELS[number]

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RGB {
  readonly r: number
  readonly g: number
  readonly b: number
}

interface RGBA extends RGB {
  readonly a: number
}

interface LayerToken {
  readonly color: string          // rgba string
  readonly 'offset-x': number    // unsigned magnitude
  readonly 'offset-y': number    // unsigned magnitude
  readonly blur: number
}

interface DepthTokens {
  readonly 'layer-0': LayerToken
  readonly 'layer-1': LayerToken
  readonly 'layer-2': LayerToken
  readonly 'layer-3': LayerToken
  readonly 'layer-4': LayerToken
  readonly 'layer-5': LayerToken
}

interface ModeTokens {
  readonly 'depth-1': DepthTokens
  readonly 'depth-2': DepthTokens
  readonly 'depth-3': DepthTokens
  readonly 'depth-4': DepthTokens
}

interface IntensityTokens {
  readonly material: {
    readonly surface: string
    readonly highlight: string
    readonly shade: string
    readonly raised: string
    readonly inset: string
  }
  readonly raised: ModeTokens
  readonly inset: ModeTokens
}

export interface NeumorphismTokenSet {
  readonly _metadata: {
    readonly type: string
    readonly description: string
    readonly generatedFrom: {
      readonly surfaceColor: string
    }
    readonly tokenCount: number
    readonly intensityLevels: readonly number[]
  }
  readonly intensities: Record<string, IntensityTokens>
}


// ---------------------------------------------------------------------------
// Depth scale (unsigned magnitudes)
// ---------------------------------------------------------------------------

const DEPTH_SCALE = [
  { elevation: 2,  blur: 4  },   // depth-1: subtle
  { elevation: 4,  blur: 8  },   // depth-2: default
  { elevation: 6,  blur: 12 },   // depth-3: pronounced
  { elevation: 8,  blur: 16 },   // depth-4: max
] as const


// ---------------------------------------------------------------------------
// Color math (madebyfabian algorithm)
// ---------------------------------------------------------------------------

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '')
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  }
}

function rgbToHex(color: RGB): string {
  const toHex = (c: number): string => {
    const h = Math.round(Math.min(Math.max(0, c), 255)).toString(16)
    return h.length === 1 ? `0${h}` : h
  }
  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`
}

function rgbaToString(color: RGBA): string {
  return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`
}

function calcColor(color: RGB, luminance: number): RGB {
  const factor = luminance / 100
  return {
    r: Math.round(Math.min(Math.max(0, color.r + (color.r * factor)), 255)),
    g: Math.round(Math.min(Math.max(0, color.g + (color.g * factor)), 255)),
    b: Math.round(Math.min(Math.max(0, color.b + (color.b * factor)), 255)),
  }
}

function deriveSurface(color: RGB, shift: number): string {
  return rgbToHex(calcColor(color, shift))
}


// ---------------------------------------------------------------------------
// Shadow color constants — intensity controlled by opacity, not color shift
// ---------------------------------------------------------------------------

const SHADOW_COLOR: RGB = { r: 0, g: 0, b: 0 }
const LIGHT_COLOR: RGB = { r: 255, g: 255, b: 255 }

// Alpha scales with depth: depth-1 = 1x, depth-2 = 2x, depth-3 = 3x, depth-4 = 4x
const DEPTH_ALPHA_SCALE = [1.0, 2.0, 3.0, 4.0] as const


// ---------------------------------------------------------------------------
// Layer generators (6 layers per depth)
// ---------------------------------------------------------------------------

// Top-left light direction: signed offset multipliers per layer
// Raised mode signs — inset inverts all signs
const LAYER_SIGNS: readonly { readonly x: number; readonly y: number }[] = [
  { x: 1, y: 1 },     // Layer 0: primary shadow (bottom-right)
  { x: -1, y: -1 },   // Layer 1: primary highlight (top-left)
  { x: 1, y: -1 },    // Layer 2: ambient wrap (top-right)
  { x: -1, y: 1 },    // Layer 3: ambient wrap (bottom-left)
  { x: -1, y: -1 },   // Layer 4: inner edge crease (light side)
  { x: 1, y: 1 },     // Layer 5: inner edge rim (shadow side)
]

function buildLayers(
  intensity: number,
  depthIndex: number,
  elevation: number,
  blur: number,
  mode: 'raised' | 'inset',
): DepthTokens {
  const borderOffset = Math.max(Math.round(Math.abs(elevation / 25)), 1)
  const borderBlur = Math.max(Math.round(borderOffset * 1.25), 2)

  // raised: shadow=BLACK, light=WHITE — inset: swapped
  const shadow = mode === 'raised' ? SHADOW_COLOR : LIGHT_COLOR
  const light = mode === 'raised' ? LIGHT_COLOR : SHADOW_COLOR

  // inset inverts all offset signs relative to raised
  const signMul = mode === 'raised' ? 1 : -1

  // base alpha = intensity% * depth multiplier (i10 depth-1 = 10%, depth-2 = 20%)
  const base = (intensity / 100) * DEPTH_ALPHA_SCALE[depthIndex]
  const clamp = (a: number): number => Math.min(Math.max(0, Math.round(a * 1000) / 1000), 1)

  return {
    'layer-0': {
      color: rgbaToString({ ...shadow, a: clamp(base * 1.0) }),
      'offset-x': elevation * LAYER_SIGNS[0].x * signMul,
      'offset-y': elevation * LAYER_SIGNS[0].y * signMul,
      blur: Math.round(blur * 1.25),
    },
    'layer-1': {
      color: rgbaToString({ ...light, a: clamp(base * 0.9) }),
      'offset-x': elevation * LAYER_SIGNS[1].x * signMul,
      'offset-y': elevation * LAYER_SIGNS[1].y * signMul,
      blur,
    },
    'layer-2': {
      color: rgbaToString({ ...shadow, a: clamp(base * 0.5) }),
      'offset-x': elevation * LAYER_SIGNS[2].x * signMul,
      'offset-y': elevation * LAYER_SIGNS[2].y * signMul,
      blur,
    },
    'layer-3': {
      color: rgbaToString({ ...light, a: clamp(base * 0.4) }),
      'offset-x': elevation * LAYER_SIGNS[3].x * signMul,
      'offset-y': elevation * LAYER_SIGNS[3].y * signMul,
      blur,
    },
    'layer-4': {
      color: rgbaToString({ ...shadow, a: clamp(base * 0.75) }),
      'offset-x': borderOffset * LAYER_SIGNS[4].x * signMul,
      'offset-y': borderOffset * LAYER_SIGNS[4].y * signMul,
      blur: borderBlur,
    },
    'layer-5': {
      color: rgbaToString({ ...light, a: clamp(base * 0.5) }),
      'offset-x': borderOffset * LAYER_SIGNS[5].x * signMul,
      'offset-y': borderOffset * LAYER_SIGNS[5].y * signMul,
      blur: borderBlur,
    },
  }
}

function buildModeTokens(
  intensity: number,
  mode: 'raised' | 'inset',
): ModeTokens {
  return {
    'depth-1': buildLayers(intensity, 0, DEPTH_SCALE[0].elevation, DEPTH_SCALE[0].blur, mode),
    'depth-2': buildLayers(intensity, 1, DEPTH_SCALE[1].elevation, DEPTH_SCALE[1].blur, mode),
    'depth-3': buildLayers(intensity, 2, DEPTH_SCALE[2].elevation, DEPTH_SCALE[2].blur, mode),
    'depth-4': buildLayers(intensity, 3, DEPTH_SCALE[3].elevation, DEPTH_SCALE[3].blur, mode),
  }
}

function buildIntensityTokens(surface: RGB, intensity: number): IntensityTokens {
  return {
    material: {
      surface: rgbToHex(surface),
      highlight: rgbToHex({ r: 255, g: 255, b: 255 }),
      shade: rgbToHex({ r: 0, g: 0, b: 0 }),
      raised: deriveSurface(surface, 3),
      inset: deriveSurface(surface, -3),
    },
    raised: buildModeTokens(intensity, 'raised'),
    inset: buildModeTokens(intensity, 'inset'),
  }
}


// ---------------------------------------------------------------------------
// Main builder -- generates ALL intensity levels
// ---------------------------------------------------------------------------

export function buildNeumorphismTokens(surfaceColor: string): NeumorphismTokenSet {
  const surface = hexToRgb(surfaceColor)

  const intensities: Record<string, IntensityTokens> = {}
  for (const level of INTENSITY_LEVELS) {
    intensities[`i${level}`] = buildIntensityTokens(surface, level)
  }

  const perIntensity = 192
  const materialPer = 5
  const totalTokens = INTENSITY_LEVELS.length * (perIntensity + materialPer)

  return {
    _metadata: {
      type: 'treatment-tokens',
      description: 'Neumorphism treatment tokens. All intensity levels generated. Recipe selects intensity per surfaceRole.',
      generatedFrom: { surfaceColor },
      tokenCount: totalTokens,
      intensityLevels: [...INTENSITY_LEVELS],
    },
    intensities,
  }
}
