/**
 * @file Capture a walker snapshot from a sandboxed preview iframe via postMessage
 * @module engine/custom-component/phase3-content/capture-walker-snapshot
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.3.c — Promise-based wrapper around the walker:capture protocol.
 *              Generates a requestId, attaches a one-shot window message listener, posts the
 *              request to the iframe, and resolves on the matching walker:result. Rejects on
 *              walker:error or after a timeout.
 * @depends walker-types.ts
 * @depends walker-iframe-source.ts
 */

import type {
  WalkerCaptureError,
  WalkerCaptureRequest,
  WalkerCaptureResponse,
  WalkerCaptureResult,
} from './walker-types'

export interface CaptureSnapshotInput {
  /** Target iframe — must have `contentWindow` (mounted in the DOM). */
  readonly iframe: { readonly contentWindow: Window | null }
  readonly componentName: string
  readonly states: WalkerCaptureRequest['states']
  /** Optional override for the request id; useful in tests. Defaults to a UUID-ish value. */
  readonly requestId?: string
  /** Reject the promise if no response arrives within this many milliseconds. Default 3000. */
  readonly timeoutMs?: number
}

const DEFAULT_TIMEOUT_MS = 3000

function generateRequestId(): string {
  // crypto.randomUUID is unavailable in older Node tests — fall back to a timestamped string.
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `walker-${Date.now()}-${Math.floor(Math.random() * 1e9)}`
}

/**
 * Send a walker:capture request to `iframe` and resolve with the response. The iframe must
 * already be loaded with the walker source (use `composeSrcDoc(..., { injectWalker: true })`).
 */
export function captureWalkerSnapshot(input: CaptureSnapshotInput): Promise<WalkerCaptureResult> {
  const { iframe, componentName, states } = input
  const contentWindow = iframe.contentWindow
  if (contentWindow === null) {
    return Promise.reject(new Error('iframe contentWindow is null — is the iframe mounted?'))
  }
  const requestId = input.requestId ?? generateRequestId()
  const timeoutMs = input.timeoutMs ?? DEFAULT_TIMEOUT_MS

  return new Promise<WalkerCaptureResult>((resolve, reject) => {
    let settled = false

    const cleanup = (): void => {
      window.removeEventListener('message', onMessage)
      window.clearTimeout(timerId)
    }

    const onMessage = (event: MessageEvent): void => {
      if (settled) return
      const data = event.data as WalkerCaptureResponse | WalkerCaptureError | undefined
      if (!data || typeof data !== 'object') return
      if (data.requestId !== requestId) return
      if (data.kind === 'walker:result') {
        settled = true
        cleanup()
        resolve(data.result)
      } else if (data.kind === 'walker:error') {
        settled = true
        cleanup()
        reject(new Error(`walker error: ${data.message}`))
      }
    }

    const timerId = window.setTimeout(() => {
      if (settled) return
      settled = true
      cleanup()
      reject(new Error(`walker capture timed out after ${timeoutMs}ms (requestId=${requestId})`))
    }, timeoutMs)

    window.addEventListener('message', onMessage)

    const request: WalkerCaptureRequest = {
      kind: 'walker:capture',
      requestId,
      componentName,
      states,
    }
    contentWindow.postMessage(request, '*')
  })
}
