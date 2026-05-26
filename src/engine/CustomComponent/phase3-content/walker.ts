/**
 * @file Deterministic DOM walker -- reads live computed styles, emits Figma JSON spec
 * @module engine/custom-component/phase3-content/walker
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 4.1 -- ::before / ::after pseudo-element synthesis. Walker reads pseudo
 *              computed style + content; emits sibling TEXT (quoted string content) or
 *              RECTANGLE (empty content with visual styling) nodes prepended / appended to the
 *              host node's children. url() / attr() / counter() content forms are v1 skipped.
 * @depends walker-types.ts
 */

import type {
  WalkerNode,
  WalkerNodeType,
  WalkerColor,
  WalkerEffect,
  WalkerFill,
  WalkerStroke,
  WalkerText,
  WalkerLayout,
  WalkerOrigin,
} from './walker-types'
import { parseBoxShadow } from './shadow-parser'
import {
  parseLinearGradient,
  parseRadialGradient,
  gradientTransformFromAngle,
  radialGradientTransform,
} from './gradient-parser'

// --------------------- pure helpers (testable without DOM) ---------------------

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals)
  return Math.round(value * factor) / factor
}

export function parsePx(value: string): number {
  const n = Number.parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

export function parseColor(value: string): WalkerColor | null {
  if (!value || value === 'transparent' || value === 'rgba(0, 0, 0, 0)') return null
  const rgbaMatch = value.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*(?:,\s*(\d+(?:\.\d+)?)\s*)?\)$/,
  )
  if (rgbaMatch) {
    const r = Number(rgbaMatch[1]) / 255
    const g = Number(rgbaMatch[2]) / 255
    const b = Number(rgbaMatch[3]) / 255
    const a = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1
    if (a === 0) return null
    return { r, g, b, a }
  }
  return null
}

/**
 * Parse a CSS hex colour (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`) into normalised 0..1
 * WalkerColor components. Returns null for invalid input or fully transparent results.
 */
export function parseHexColor(value: string): WalkerColor | null {
  if (!value || value[0] !== '#') return null
  const hex = value.slice(1)
  const len = hex.length
  if (![3, 4, 6, 8].includes(len)) return null
  const expand = (start: number, count: number): number => {
    const slice = hex.slice(start, start + count)
    const repeated = count === 1 ? slice + slice : slice
    const n = Number.parseInt(repeated, 16)
    return Number.isFinite(n) ? n : -1
  }
  let r: number, g: number, b: number, a = 255
  if (len === 3 || len === 4) {
    r = expand(0, 1); g = expand(1, 1); b = expand(2, 1)
    if (len === 4) a = expand(3, 1)
  } else {
    r = expand(0, 2); g = expand(2, 2); b = expand(4, 2)
    if (len === 8) a = expand(6, 2)
  }
  if (r < 0 || g < 0 || b < 0 || a < 0) return null
  if (a === 0) return null
  return { r: r / 255, g: g / 255, b: b / 255, a: a / 255 }
}

/**
 * Convert a CSS computed `transform` value to a Figma-convention rotation in degrees.
 * CSS positive degrees rotate clockwise; Figma positive degrees rotate counter-clockwise.
 * For `matrix(a, b, c, d, tx, ty)`, CSS rotation = atan2(b, a). Return value is negated.
 */
export function extractRotation(transformValue: string): number {
  if (!transformValue || transformValue === 'none') return 0
  const matrix2dMatch = transformValue.match(
    /matrix\(\s*([-\d.eE]+)\s*,\s*([-\d.eE]+)\s*,\s*([-\d.eE]+)\s*,\s*([-\d.eE]+)\s*,\s*([-\d.eE]+)\s*,\s*([-\d.eE]+)\s*\)/,
  )
  if (matrix2dMatch) {
    const a = Number(matrix2dMatch[1])
    const b = Number(matrix2dMatch[2])
    return roundTo(-Math.atan2(b, a) * (180 / Math.PI), 4)
  }
  const matrix3dMatch = transformValue.match(/matrix3d\(([^)]+)\)/)
  if (matrix3dMatch) {
    const parts = matrix3dMatch[1].split(',').map((s) => Number(s.trim()))
    if (parts.length === 16) {
      return roundTo(-Math.atan2(parts[1], parts[0]) * (180 / Math.PI), 4)
    }
  }
  return 0
}

export type JustifyAlign = WalkerLayout['primaryAlign']
export type CrossAlign = WalkerLayout['counterAlign']

export function mapJustify(value: string): JustifyAlign {
  switch (value) {
    case 'flex-end':
    case 'end':
      return 'MAX'
    case 'center':
      return 'CENTER'
    case 'space-between':
      return 'SPACE_BETWEEN'
    default:
      return 'MIN'
  }
}

export function mapAlign(value: string): CrossAlign {
  switch (value) {
    case 'flex-end':
    case 'end':
      return 'MAX'
    case 'center':
      return 'CENTER'
    default:
      return 'MIN'
  }
}

export function isFlexOrGrid(display: string): boolean {
  return display === 'flex' || display === 'inline-flex' || display === 'grid' || display === 'inline-grid'
}

export function classifyNodeType(input: {
  width: number
  height: number
  cornerRadius: number | null
  hasElementChildren: boolean
  isTextLeaf: boolean
  display: string
}): WalkerNodeType {
  if (input.isTextLeaf) return 'TEXT'
  if (
    !input.hasElementChildren &&
    input.width > 0 &&
    Math.abs(input.width - input.height) < 0.5 &&
    input.cornerRadius !== null &&
    input.cornerRadius >= input.width / 2 - 0.5
  ) {
    return 'ELLIPSE'
  }
  if (!input.hasElementChildren && !isFlexOrGrid(input.display)) {
    return 'RECTANGLE'
  }
  return 'FRAME'
}

export function deriveRole(input: {
  tagName: string
  classNames: readonly string[]
  index: number
  parentRole: string | null
}): WalkerOrigin {
  const { tagName, classNames, index, parentRole } = input
  let role: string
  if (classNames.length > 0) {
    role = classNames[0]
  } else if (parentRole) {
    role = `${parentRole}-child-${index}`
  } else {
    role = `${tagName}-${index}`
  }
  return { tagName, classNames, role }
}

export function stripFontFamily(value: string): string {
  return value.split(',')[0].trim().replace(/^['"]|['"]$/g, '')
}

/**
 * Compute the unrotated local top-left position of a node in its parent's coordinate space.
 *
 * `getBoundingClientRect()` returns the axis-aligned bounding box, which for a rotated element
 * encloses the rotated geometry — its width/height are larger than the computed CSS values.
 * The geometric center of that box, however, coincides with the center of the unrotated box
 * (rotation pivots around the box center by CSS spec default). So we derive the unrotated
 * top-left by subtracting half the computed (unrotated) size from the bbox center, then
 * translate into the parent's local coordinate space.
 */
export function computeLocalPosition(input: {
  rect: { left: number; top: number; width: number; height: number }
  parentOrigin: { x: number; y: number }
  computedWidth: number
  computedHeight: number
}): { x: number; y: number } {
  const { rect, parentOrigin, computedWidth, computedHeight } = input
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  return {
    x: roundTo(centerX - computedWidth / 2 - parentOrigin.x, 2),
    y: roundTo(centerY - computedHeight / 2 - parentOrigin.y, 2),
  }
}

export function resolveCornerRadius(raw: string, width: number, height: number): number | null {
  if (!raw) return null
  if (raw.endsWith('%')) {
    const pct = Number.parseFloat(raw) / 100
    if (!Number.isFinite(pct)) return null
    const min = Math.min(width, height)
    return roundTo(pct * min, 2)
  }
  const px = parsePx(raw)
  return px > 0 ? px : null
}

// --------------------- pseudo-element synthesis (testable pure helpers) ---------------------

export type PseudoContentKind = 'none' | 'text' | 'unsupported'

export interface PseudoContent {
  readonly kind: PseudoContentKind
  /** Decoded string value when kind=='text' (may be empty for `content: ''`). Empty otherwise. */
  readonly value: string
}

/**
 * Parse a `content` computed-style value into a structured representation.
 *
 * - `none` / `normal` -> kind='none' (pseudo-element does not generate a box).
 * - A single quoted string (`"foo"` / `'foo'`) -> kind='text' with the unquoted value. Empty
 *   string is preserved so the caller can decide whether to emit a decorative empty-content box.
 * - Anything containing `url(...)`, `attr(...)`, `counter(...)`, `counters(...)`, `image(...)`,
 *   `open-quote`, `close-quote`, or that mixes function calls with literals -> kind='unsupported'.
 *   v1 walker drops these; they belong to future raster / counter handling passes.
 */
export function parsePseudoContent(raw: string): PseudoContent {
  if (!raw) return { kind: 'none', value: '' }
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed === 'none' || trimmed === 'normal') {
    return { kind: 'none', value: '' }
  }
  // Reject any value containing functional notation or named content forms.
  if (/\b(?:url|attr|counter|counters|image|image-set|linear-gradient|radial-gradient|var)\s*\(/i.test(trimmed)) {
    return { kind: 'unsupported', value: '' }
  }
  if (/\b(?:open-quote|close-quote|no-open-quote|no-close-quote)\b/i.test(trimmed)) {
    return { kind: 'unsupported', value: '' }
  }
  // Strip a single outer pair of double or single quotes. CSS allows escaped quotes within;
  // computed style reports the parsed/decoded form so we just unescape `\"` -> `"` and `\'` -> `'`.
  const doubleMatch = trimmed.match(/^"((?:[^"\\]|\\.)*)"$/)
  if (doubleMatch) {
    return { kind: 'text', value: doubleMatch[1].replace(/\\(.)/g, '$1') }
  }
  const singleMatch = trimmed.match(/^'((?:[^'\\]|\\.)*)'$/)
  if (singleMatch) {
    return { kind: 'text', value: singleMatch[1].replace(/\\(.)/g, '$1') }
  }
  return { kind: 'unsupported', value: '' }
}

export interface PseudoStyleSnapshot {
  readonly width: string
  readonly height: string
  readonly backgroundColor: string
  readonly color: string
  readonly borderTopWidth: string
  readonly borderTopStyle: string
  readonly borderTopColor: string
  readonly borderTopLeftRadius: string
  readonly opacity: string
  readonly fontFamily: string
  readonly fontSize: string
  readonly fontWeight: string
  readonly lineHeight: string
  readonly letterSpacing: string
  readonly display: string
  readonly top: string
  readonly left: string
  readonly transform: string
}

export interface SynthesizePseudoNodeInput {
  readonly parentRole: string
  readonly side: 'before' | 'after'
  readonly style: PseudoStyleSnapshot
  readonly content: PseudoContent
}

/**
 * Synthesize a WalkerNode representing a ::before / ::after pseudo-element. Returns null when the
 * pseudo would not generate a visible box (no content, no visual styling, no dimensions).
 *
 * Position is (0, 0) in parent-local coordinates by design: pseudo-element bounding rects are not
 * exposed by the DOM, so v1 walker treats the pseudo as a layout child anchored to parent origin.
 * Auto-layout containers (parent with flex/grid) absorb pseudos as siblings in declaration order;
 * absolutely-positioned parents inherit the layout limitation as a known gap.
 */
export function synthesizePseudoNode(input: SynthesizePseudoNodeInput): WalkerNode | null {
  const { parentRole, side, style, content } = input
  if (content.kind === 'none' || content.kind === 'unsupported') return null

  const width = parsePx(style.width)
  const height = parsePx(style.height)
  const isPseudoText = content.kind === 'text' && content.value.length > 0
  const fills = (() => {
    if (isPseudoText) {
      const textColor = parseColor(style.color)
      return textColor ? [{ type: 'SOLID' as const, color: textColor }] : []
    }
    const bg = parseColor(style.backgroundColor)
    return bg ? [{ type: 'SOLID' as const, color: bg }] : []
  })()
  const strokeWidth = parsePx(style.borderTopWidth)
  const strokeStyle = style.borderTopStyle
  const strokeColor =
    strokeWidth > 0 && strokeStyle !== 'none' && strokeStyle !== 'hidden'
      ? parseColor(style.borderTopColor)
      : null
  const strokes: readonly WalkerStroke[] = strokeColor ? [{ type: 'SOLID', color: strokeColor }] : []
  const strokeWeightOut = strokeColor ? strokeWidth : null
  const cornerRadius = resolveCornerRadius(style.borderTopLeftRadius, width, height)
  const opacity = (() => {
    const o = Number.parseFloat(style.opacity)
    if (!Number.isFinite(o)) return 1
    return Math.max(0, Math.min(1, o))
  })()

  const isTextLeaf = content.kind === 'text' && content.value.length > 0
  // Empty string content + no visual styling + no dimensions -> nothing to render.
  if (!isTextLeaf) {
    const hasVisual = fills.length > 0 || strokes.length > 0
    if (!hasVisual && width === 0 && height === 0) return null
  }

  const text: WalkerText | null = isTextLeaf
    ? {
        characters: content.value,
        fontFamily: stripFontFamily(style.fontFamily),
        fontSize: parsePx(style.fontSize),
        fontWeight: Number.parseInt(style.fontWeight, 10) || 400,
        lineHeight: style.lineHeight === 'normal' ? null : parsePx(style.lineHeight) || null,
        letterSpacing: style.letterSpacing === 'normal' ? null : parsePx(style.letterSpacing) || null,
      }
    : null

  const role = `${parentRole}-${side}`
  const type: WalkerNodeType = classifyNodeType({
    width,
    height,
    cornerRadius,
    hasElementChildren: false,
    isTextLeaf,
    display: style.display,
  })

  // Resolve x/y from absolute-positioning hints. `top` / `left` from getComputedStyle on a
  // pseudo-element are usually resolved to px by the browser (percentages -> px against the
  // offset parent). `transform` translate(-50%,-50%) collapses into the matrix tx/ty in px.
  const topPx = parsePx(style.top)
  const leftPx = parsePx(style.left)
  const { tx, ty } = extractTranslation(style.transform)
  const x = roundTo(leftPx + tx, 2)
  const y = roundTo(topPx + ty, 2)

  return {
    type,
    name: role,
    origin: { tagName: side === 'before' ? '::before' : '::after', classNames: [], role },
    width: roundTo(width, 2),
    height: roundTo(height, 2),
    x,
    y,
    rotation: 0,
    opacity,
    fills,
    strokes,
    strokeWeight: strokeWeightOut,
    cornerRadius,
    effects: [],
    text,
    layout: null,
    svgSource: null,
    children: [],
  }
}

// --------------------- walker (DOM-dependent) ---------------------

export interface WalkDocumentOptions {
  readonly rootRect?: { readonly x: number; readonly y: number }
}

function isVisible(el: Element, style: CSSStyleDeclaration): boolean {
  if (style.display === 'none') return false
  if (style.visibility === 'hidden' || style.visibility === 'collapse') return false
  const rect = el.getBoundingClientRect()
  return !(rect.width === 0 && rect.height === 0)
}

function extractFills(style: CSSStyleDeclaration): readonly WalkerFill[] {
  const fills: WalkerFill[] = []
  const bg = parseColor(style.backgroundColor)
  if (bg) fills.push({ type: 'SOLID', color: bg })
  const gradientFill = extractGradientFill(style.backgroundImage)
  if (gradientFill !== null) fills.push(gradientFill)
  return fills
}

/**
 * Read the computed `background-image` value and return a gradient fill when it is a v1-supported
 * linear-gradient. Returns null for `none`, `url(...)`, unsupported gradient forms, or layered
 * backgrounds (browser still reports a comma-separated list -- we only consume the FIRST entry).
 */
export function extractGradientFill(backgroundImage: string): WalkerFill | null {
  if (!backgroundImage || backgroundImage === 'none') return null
  const firstLayer = takeFirstBackgroundLayer(backgroundImage)
  if (firstLayer === null) return null
  const linear = parseLinearGradient(firstLayer)
  if (linear !== null) {
    return {
      type: 'GRADIENT_LINEAR',
      stops: linear.stops,
      gradientTransform: gradientTransformFromAngle(linear.angle),
    }
  }
  const radial = parseRadialGradient(firstLayer)
  if (radial !== null) {
    return {
      type: 'GRADIENT_RADIAL',
      stops: radial.stops,
      gradientTransform: radialGradientTransform(),
    }
  }
  return null
}

/**
 * `background-image` may be a comma-separated stack of layers (e.g. `linear-gradient(...),
 * url(bg.png)`). Return the first layer string while respecting parenthesis depth so commas
 * inside `rgb(...)` / colour functions don't trigger an early split.
 */
export function takeFirstBackgroundLayer(value: string): string | null {
  let depth = 0
  for (let i = 0; i < value.length; i++) {
    const ch = value[i]
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ',' && depth === 0) return value.slice(0, i).trim()
  }
  return value.trim()
}

function extractStroke(style: CSSStyleDeclaration): {
  strokes: readonly WalkerStroke[]
  weight: number | null
} {
  // Border-top first (uniform border assumption per plan Out of Scope).
  const borderWidth = parsePx(style.borderTopWidth)
  const borderStyle = style.borderTopStyle
  if (
    borderWidth > 0 &&
    borderStyle !== 'none' &&
    borderStyle !== 'hidden'
  ) {
    const color = parseColor(style.borderTopColor)
    if (color) return { strokes: [{ type: 'SOLID', color }], weight: borderWidth }
  }
  // Fallback to CSS outline. `outline` does not affect layout but draws a stroke
  // around the box; in Figma we surface it as a stroke since the visual effect
  // is identical for solid outlines.
  const outlineWidth = parsePx(style.outlineWidth)
  const outlineStyle = style.outlineStyle
  if (
    outlineWidth > 0 &&
    outlineStyle !== 'none' &&
    outlineStyle !== 'hidden'
  ) {
    const color = parseColor(style.outlineColor)
    if (color) return { strokes: [{ type: 'SOLID', color }], weight: outlineWidth }
  }
  return { strokes: [], weight: null }
}

function extractEffects(style: CSSStyleDeclaration): readonly WalkerEffect[] {
  const raw = style.boxShadow
  if (!raw || raw === 'none') return []
  const layers = parseBoxShadow(raw)
  const out: WalkerEffect[] = []
  for (const layer of layers) {
    // Shadow parser normalises colour to lower-case hex when possible. Fall back to rgb / rgba
    // when the source contained those forms verbatim and the normaliser passed them through.
    const color = parseHexColor(layer.color) ?? parseColor(layer.color)
    if (!color) continue
    out.push({
      type: layer.inset ? 'INNER_SHADOW' : 'DROP_SHADOW',
      offsetX: layer.offsetX,
      offsetY: layer.offsetY,
      blur: layer.blur,
      spread: layer.spread,
      color,
    })
  }
  return out
}

function extractOpacity(style: CSSStyleDeclaration): number {
  const opacity = Number.parseFloat(style.opacity)
  if (!Number.isFinite(opacity)) return 1
  return Math.max(0, Math.min(1, opacity))
}

function snapshotPseudoStyle(style: CSSStyleDeclaration): PseudoStyleSnapshot {
  return {
    width: style.width,
    height: style.height,
    backgroundColor: style.backgroundColor,
    color: style.color,
    borderTopWidth: style.borderTopWidth,
    borderTopStyle: style.borderTopStyle,
    borderTopColor: style.borderTopColor,
    borderTopLeftRadius: style.borderTopLeftRadius,
    opacity: style.opacity,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    display: style.display,
    top: style.top,
    left: style.left,
    transform: style.transform,
  }
}

/**
 * Parse the translation component (tx, ty) from a computed `transform` matrix value.
 * Returns (0, 0) for `none` or unparseable input. Browser resolves percentage translates
 * (e.g. `translate(-50%, -50%)`) into px before composing the matrix, so the returned
 * tx/ty are already in pixels.
 */
export function extractTranslation(transformValue: string): { tx: number; ty: number } {
  if (!transformValue || transformValue === 'none') return { tx: 0, ty: 0 }
  const m2 = transformValue.match(/matrix\(([^)]+)\)/)
  if (m2) {
    const parts = m2[1].split(',').map((s) => Number.parseFloat(s.trim()))
    if (parts.length === 6 && Number.isFinite(parts[4]) && Number.isFinite(parts[5])) {
      return { tx: parts[4], ty: parts[5] }
    }
  }
  const m3 = transformValue.match(/matrix3d\(([^)]+)\)/)
  if (m3) {
    const parts = m3[1].split(',').map((s) => Number.parseFloat(s.trim()))
    if (parts.length === 16 && Number.isFinite(parts[12]) && Number.isFinite(parts[13])) {
      return { tx: parts[12], ty: parts[13] }
    }
  }
  return { tx: 0, ty: 0 }
}

function extractPseudoChild(
  el: Element,
  side: 'before' | 'after',
  parentRole: string,
): WalkerNode | null {
  const selector = side === 'before' ? '::before' : '::after'
  const pseudoStyle = window.getComputedStyle(el, selector)
  // Some environments return a CSSStyleDeclaration with empty `content` when the pseudo doesn't
  // exist. parsePseudoContent collapses both none/normal and empty-string-with-no-visual to skip.
  const content = parsePseudoContent(pseudoStyle.content)
  if (content.kind === 'none' || content.kind === 'unsupported') return null
  return synthesizePseudoNode({
    parentRole,
    side,
    style: snapshotPseudoStyle(pseudoStyle),
    content,
  })
}

function extractText(el: Element, style: CSSStyleDeclaration): WalkerText | null {
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === 1) return null
  }
  const characters = el.textContent?.trim() ?? ''
  if (characters.length === 0) return null
  const fontSize = parsePx(style.fontSize)
  const fontWeight = Number.parseInt(style.fontWeight, 10) || 400
  const lineHeightRaw = style.lineHeight
  const lineHeight = lineHeightRaw === 'normal' ? null : parsePx(lineHeightRaw) || null
  const letterSpacingRaw = style.letterSpacing
  const letterSpacing = letterSpacingRaw === 'normal' ? null : parsePx(letterSpacingRaw) || null
  return {
    characters,
    fontFamily: stripFontFamily(style.fontFamily),
    fontSize,
    fontWeight,
    lineHeight,
    letterSpacing,
  }
}

function deriveName(origin: WalkerOrigin): string {
  if (origin.classNames.length > 0) return origin.classNames[0]
  return origin.role
}

function walk(
  el: Element,
  parentRect: { x: number; y: number },
  index: number,
  parentRole: string | null,
): WalkerNode | null {
  const style = window.getComputedStyle(el)
  if (!isVisible(el, style)) return null

  const origin = deriveRole({
    tagName: el.tagName.toLowerCase(),
    classNames: Array.from(el.classList),
    index,
    parentRole,
  })
  const rect = el.getBoundingClientRect()
  const computedWidth = parsePx(style.width) || rect.width
  const computedHeight = parsePx(style.height) || rect.height
  const rotation = extractRotation(style.transform)
  const { x, y } = computeLocalPosition({
    rect,
    parentOrigin: parentRect,
    computedWidth,
    computedHeight,
  })

  // SVG short-circuit: when the element itself is an <svg>, capture its serialised source and
  // emit a leaf SVG node. Figma's plugin API can build vector geometry from raw SVG via
  // `figma.createNodeFromSvg`, so we don't walk the inner DOM ourselves.
  const tagLower = el.tagName.toLowerCase()
  if (tagLower === 'svg') {
    const svgSource = el.outerHTML
    return {
      type: 'SVG',
      name: deriveName(origin),
      origin,
      width: roundTo(computedWidth, 2),
      height: roundTo(computedHeight, 2),
      x,
      y,
      rotation,
      opacity: extractOpacity(style),
      fills: [],
      strokes: [],
      strokeWeight: null,
      cornerRadius: null,
      effects: [],
      text: null,
      layout: null,
      svgSource,
      children: [],
    }
  }

  let fills: readonly WalkerFill[] = extractFills(style)
  const strokeData = extractStroke(style)
  const cornerRadius = resolveCornerRadius(style.borderTopLeftRadius, computedWidth, computedHeight)
  const opacity = extractOpacity(style)
  // Auto-layout disabled: walker emits absolute x/y positioning for all children.
  // Avoids Figma auto-layout collapsing radial / absolute-positioned layouts.
  const layout = null
  const effects = extractEffects(style)
  const svgSource: string | null = null

  const childEls = Array.from(el.children)
  const beforeNode = extractPseudoChild(el, 'before', origin.role)
  const afterNode = extractPseudoChild(el, 'after', origin.role)
  const hasElementChildren = childEls.length > 0 || beforeNode !== null || afterNode !== null
  const text = hasElementChildren ? null : extractText(el, style)
  const isTextLeaf = text !== null

  const type = classifyNodeType({
    width: computedWidth,
    height: computedHeight,
    cornerRadius,
    hasElementChildren,
    isTextLeaf,
    display: style.display,
  })

  // For TEXT leaves, walker's `fills` carries the text colour (CSS `color`),
  // not the background. Override extractFills' background-derived result.
  if (isTextLeaf) {
    const textColor = parseColor(style.color)
    if (textColor) {
      fills = [{ type: 'SOLID', color: textColor }]
    }
  }

  const nextParentRect = { x: rect.left, y: rect.top }
  const children: WalkerNode[] = []
  if (beforeNode !== null) children.push(beforeNode)
  childEls.forEach((child, childIndex) => {
    const childNode = walk(child, nextParentRect, childIndex, origin.role)
    if (childNode !== null) children.push(childNode)
  })
  if (afterNode !== null) children.push(afterNode)

  // Re-express child positions in PARENT'S UNROTATED local frame so Figma can rotate the
  // parent and have children rotate correctly with it. Child iframe-world center was already
  // captured post-parent-rotation; convert that delta back into parent-local coords by
  // applying the inverse rotation around the parent's iframe-world center.
  if (rotation !== 0 && children.length > 0) {
    const parentCenterIframeX = rect.left + rect.width / 2
    const parentCenterIframeY = rect.top + rect.height / 2
    // delta_iframe = R(CSS_angle) * delta_local. Walker stores Figma_rotation = -CSS_angle.
    // Inverse: delta_local = R(-CSS_angle) * delta_iframe = R(walker_rotation) * delta_iframe.
    const rad = rotation * Math.PI / 180
    const cosR = Math.cos(rad)
    const sinR = Math.sin(rad)
    const parentLocalCenterX = computedWidth / 2
    const parentLocalCenterY = computedHeight / 2
    for (let i = 0; i < children.length; i++) {
      const child = children[i]
      // Reconstruct child's iframe-world center from its current (bbox-relative) x/y.
      const childIframeCenterX = rect.left + child.x + child.width / 2
      const childIframeCenterY = rect.top + child.y + child.height / 2
      const dx = childIframeCenterX - parentCenterIframeX
      const dy = childIframeCenterY - parentCenterIframeY
      const localDx = dx * cosR - dy * sinR
      const localDy = dx * sinR + dy * cosR
      const newX = roundTo(parentLocalCenterX + localDx - child.width / 2, 2)
      const newY = roundTo(parentLocalCenterY + localDy - child.height / 2, 2)
      children[i] = { ...child, x: newX, y: newY } as WalkerNode
    }
  }

  return {
    type,
    name: deriveName(origin),
    origin,
    width: roundTo(computedWidth, 2),
    height: roundTo(computedHeight, 2),
    x,
    y,
    rotation,
    opacity,
    fills,
    strokes: strokeData.strokes,
    strokeWeight: strokeData.weight,
    cornerRadius,
    effects,
    text,
    layout,
    svgSource,
    children,
  }
}

const EMPTY_ROOT: WalkerNode = {
  type: 'FRAME',
  name: 'root',
  origin: { tagName: 'div', classNames: [], role: 'root' },
  width: 0,
  height: 0,
  x: 0,
  y: 0,
  rotation: 0,
  opacity: 1,
  fills: [],
  strokes: [],
  strokeWeight: null,
  cornerRadius: null,
  effects: [],
  text: null,
  layout: null,
  svgSource: null,
  children: [],
}

export function walkDocument(root: Element, options: WalkDocumentOptions = {}): WalkerNode {
  const baseRect = options.rootRect ?? (() => {
    const r = root.getBoundingClientRect()
    return { x: r.left, y: r.top }
  })()
  const result = walk(root, baseRect, 0, null)
  return result ?? EMPTY_ROOT
}
