/**
 * @file Parse the CSS transform shorthand into individual functions, extract rotation, rebuild with overrides
 * @module engine/custom-component/parse-transform
 * @category engine
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change initial — rotation extraction for the Rotation slot; rebuildTransform swaps rotation in place
 */

export interface TransformFunction {
  readonly fn: string
  readonly args: readonly string[]
}

const FUNCTION_PATTERN = /([a-zA-Z]+)\(([^)]+)\)/g

export function parseTransform(value: string): readonly TransformFunction[] {
  const out: TransformFunction[] = []
  let match: RegExpExecArray | null
  FUNCTION_PATTERN.lastIndex = 0
  while ((match = FUNCTION_PATTERN.exec(value)) !== null) {
    out.push({
      fn: match[1],
      args: match[2].split(',').map((s) => s.trim()),
    })
  }
  return out
}

function isRotation(fn: string): boolean {
  return fn === 'rotate' || fn === 'rotateZ'
}

export function getRotationDeg(value: string): number | null {
  for (const tf of parseTransform(value)) {
    if (!isRotation(tf.fn)) continue
    const arg = tf.args[0]
    const m = /^(-?\d*\.?\d+)deg$/.exec(arg)
    if (m !== null) return parseFloat(m[1])
  }
  return null
}

export function rebuildTransform(
  functions: readonly TransformFunction[],
  rotationOverrideDeg: number | null,
): string {
  if (rotationOverrideDeg === null) {
    return functions.map((tf) => `${tf.fn}(${tf.args.join(', ')})`).join(' ')
  }

  const parts: string[] = []
  let rotationEmitted = false
  for (const tf of functions) {
    if (isRotation(tf.fn)) {
      parts.push(`${tf.fn}(${rotationOverrideDeg}deg)`)
      rotationEmitted = true
    } else {
      parts.push(`${tf.fn}(${tf.args.join(', ')})`)
    }
  }
  if (!rotationEmitted) parts.push(`rotate(${rotationOverrideDeg}deg)`)
  return parts.join(' ')
}
