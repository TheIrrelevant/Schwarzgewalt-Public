/**
 * @file Walker output shape -- deterministic JSON spec produced from a live preview DOM
 * @module engine/custom-component/phase3-content/walker-types
 * @category engine
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 5.b -- drop WalkerText.textStyleId and TextStyleAssignment plumbing. The
 *              figma emitter now binds the chosen text style to every created TEXT node in a
 *              single post-pass.
 */

export type WalkerNodeType = 'FRAME' | 'RECTANGLE' | 'ELLIPSE' | 'TEXT' | 'SVG'

export interface WalkerColor {
  readonly r: number
  readonly g: number
  readonly b: number
  readonly a: number
}

export interface WalkerGradientStop {
  readonly position: number
  readonly color: WalkerColor
}

/** Figma `Transform`: 2 rows x 3 cols. Encodes the gradient direction relative to unit-square. */
export type WalkerGradientTransform = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
]

export interface WalkerSolidFill {
  readonly type: 'SOLID'
  readonly color: WalkerColor
}

export interface WalkerGradientFill {
  readonly type: 'GRADIENT_LINEAR' | 'GRADIENT_RADIAL'
  readonly stops: readonly WalkerGradientStop[]
  readonly gradientTransform: WalkerGradientTransform
}

export type WalkerFill = WalkerSolidFill | WalkerGradientFill

export interface WalkerStroke {
  readonly type: 'SOLID'
  readonly color: WalkerColor
}

export interface WalkerText {
  readonly characters: string
  readonly fontFamily: string
  readonly fontSize: number
  readonly fontWeight: number
  readonly lineHeight: number | null
  readonly letterSpacing: number | null
}

export interface WalkerLayout {
  readonly mode: 'HORIZONTAL' | 'VERTICAL'
  readonly itemSpacing: number
  readonly paddingTop: number
  readonly paddingRight: number
  readonly paddingBottom: number
  readonly paddingLeft: number
  readonly primaryAlign: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN'
  readonly counterAlign: 'MIN' | 'CENTER' | 'MAX'
}

/**
 * Origin selector that produced this node. Walker preserves the precedence-winning
 * CSS class (or empty string for synthesized/tag-only nodes) so the emitter can
 * key alias variables back to the source authoring intent.
 */
export interface WalkerOrigin {
  readonly tagName: string
  readonly classNames: readonly string[]
  /** Role label used for alias naming. Class-derived kebab-case, else `${tag}-${index}`. */
  readonly role: string
}

/**
 * Figma effect counterpart of a single parsed CSS `box-shadow` layer. Drop / inner shadows map
 * to `DROP_SHADOW` / `INNER_SHADOW` respectively. Color is pre-resolved to a WalkerColor so the
 * emitter can treat it identically to fill / stroke paints.
 */
export interface WalkerEffect {
  readonly type: 'DROP_SHADOW' | 'INNER_SHADOW'
  readonly offsetX: number
  readonly offsetY: number
  readonly blur: number
  readonly spread: number
  readonly color: WalkerColor
}

export interface WalkerNode {
  readonly type: WalkerNodeType
  readonly name: string
  readonly origin: WalkerOrigin
  readonly width: number
  readonly height: number
  readonly x: number
  readonly y: number
  readonly rotation: number
  readonly opacity: number
  readonly fills: readonly WalkerFill[]
  readonly strokes: readonly WalkerStroke[]
  readonly strokeWeight: number | null
  readonly cornerRadius: number | null
  readonly effects: readonly WalkerEffect[]
  readonly text: WalkerText | null
  readonly layout: WalkerLayout | null
  /** Raw `<svg ...>...</svg>` serialised source; only set when type === 'SVG'. */
  readonly svgSource: string | null
  readonly children: readonly WalkerNode[]
}

export interface WalkerStateSpec {
  /** null = Base / default state, otherwise the friendly label from extract-figma-objects. */
  readonly stateKey: string | null
  readonly root: WalkerNode
}

export interface WalkerCaptureResult {
  readonly componentName: string
  readonly states: readonly WalkerStateSpec[]
}

/** Message protocol between parent window and the walker injected into the preview iframe. */
export interface WalkerCaptureRequest {
  readonly kind: 'walker:capture'
  readonly requestId: string
  readonly componentName: string
  readonly states: readonly {
    readonly stateKey: string | null
    readonly overrideCss: string | null
  }[]
}

export interface WalkerCaptureResponse {
  readonly kind: 'walker:result'
  readonly requestId: string
  readonly result: WalkerCaptureResult
}

export interface WalkerCaptureError {
  readonly kind: 'walker:error'
  readonly requestId: string
  readonly message: string
}

export type WalkerMessage = WalkerCaptureRequest | WalkerCaptureResponse | WalkerCaptureError
