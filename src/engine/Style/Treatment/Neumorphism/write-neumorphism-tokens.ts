/**
 * @file Writes generated neumorphism tokens to docs/tokens/neumorphism-tokens.json
 * @module engine/Style/Treatment/Neumorphism/write-neumorphism-tokens
 * @category engine
 * @depends engine/Style/Treatment/Neumorphism/neumorphism-token-builder
 */

import { buildNeumorphismTokens } from './neumorphism-token-builder'
import type { NeumorphismTokenSet } from './neumorphism-token-builder'


interface WriteResult {
  readonly success: boolean
  readonly path: string
  readonly tokenCount: number
  readonly error?: string
}

/**
 * Generate neumorphism tokens and write to docs/tokens/neumorphism-tokens.json
 * via the Vite file-writer plugin endpoint.
 */
export async function writeNeumorphismTokens(
  surfaceColor: string,
): Promise<WriteResult> {
  const tokens: NeumorphismTokenSet = buildNeumorphismTokens(surfaceColor)

  const targetPath = 'docs/tokens/neumorphism-tokens.json'

  try {
    const response = await fetch('/api/write-files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        files: [
          {
            path: targetPath,
            content: JSON.stringify(tokens, null, 2),
          },
        ],
      }),
    })

    if (!response.ok) {
      const text = await response.text()
      return {
        success: false,
        path: targetPath,
        tokenCount: 0,
        error: `Write failed: ${response.status} ${text}`,
      }
    }

    return {
      success: true,
      path: targetPath,
      tokenCount: tokens._metadata.tokenCount,
    }
  } catch (err) {
    return {
      success: false,
      path: targetPath,
      tokenCount: 0,
      error: err instanceof Error ? err.message : String(err),
    }
  }
}
