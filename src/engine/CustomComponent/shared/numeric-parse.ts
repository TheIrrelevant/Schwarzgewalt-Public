/**
 * @file Parse CSS numeric values into pixel units for token matching
 * @module engine/custom-component/numeric-parse
 * @category engine
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — P3 supports px/rem/em (assumes root font-size = 16px)
 */

const ROOT_FONT_SIZE = 16

const NUMERIC_PATTERN = /^(-?\d*\.?\d+)(px|rem|em)?$/

export function parseNumericToPx(value: string): number | null {
  const m = NUMERIC_PATTERN.exec(value.trim())
  if (m === null) return null
  const num = parseFloat(m[1])
  if (!Number.isFinite(num)) return null
  const unit = m[2] ?? 'px'
  switch (unit) {
    case 'px':
      return num
    case 'rem':
    case 'em':
      return num * ROOT_FONT_SIZE
    default:
      return null
  }
}

export interface NearestNumericResult {
  readonly index: number
  readonly delta: number
}

export function findNearestNumeric(
  targetPx: number,
  candidates: readonly number[],
): NearestNumericResult | null {
  if (candidates.length === 0) return null
  let bestIndex = 0
  let bestDelta = Math.abs(candidates[0] - targetPx)
  for (let i = 1; i < candidates.length; i++) {
    const d = Math.abs(candidates[i] - targetPx)
    if (d < bestDelta) {
      bestDelta = d
      bestIndex = i
    }
  }
  return { index: bestIndex, delta: bestDelta }
}
