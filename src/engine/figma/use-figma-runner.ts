/**
 * @file use_figma adapter — single-call JS execution inside Figma Plugin API
 * @module engine/figma/use-figma-runner
 * @category engine
 * @depends vite-plugin-figma-bridge.ts
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change initial creation — Phase 0 of use_figma migration
 */

export interface FigmaApiResponse {
  readonly ok?: boolean
  readonly error?: string
  readonly result?: unknown
}

export type CallFigmaTool = (
  tool: string,
  params?: Record<string, unknown>,
) => Promise<FigmaApiResponse>

export type CallUseFigma = (
  code: string,
  description?: string,
  timeoutMs?: number,
) => Promise<unknown>

export function makeCallUseFigma(callFigmaTool: CallFigmaTool): CallUseFigma {
  return async (code: string, description?: string, timeoutMs?: number): Promise<unknown> => {
    const params: Record<string, unknown> = { code, description }
    if (timeoutMs != null) params.timeoutMs = timeoutMs

    const response = await callFigmaTool('use_figma', params)

    if (response.error) {
      throw new Error(response.error)
    }

    return response.result
  }
}
