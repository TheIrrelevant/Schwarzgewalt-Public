/**
 * @file Color parsing utilities shared across treatment builders
 * @module engine/Style/Treatment/color-utils
 * @category engine
 */

export function parseHexColor(hex: string): { r: number; g: number; b: number; a: number } {
  if (hex === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
  const clean = hex.replace('#', '')
  const r = parseInt(clean.substring(0, 2), 16) / 255
  const g = parseInt(clean.substring(2, 4), 16) / 255
  const b = parseInt(clean.substring(4, 6), 16) / 255
  const a = clean.length === 8 ? parseInt(clean.substring(6, 8), 16) / 255 : 1
  return { r, g, b, a }
}

export function angleToHandlePositions(angleDeg: number): { x: number; y: number }[] {
  const rad = (angleDeg * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  return [
    { x: 0.5 - cos * 0.5, y: 0.5 - sin * 0.5 },
    { x: 0.5 + cos * 0.5, y: 0.5 + sin * 0.5 },
  ]
}
