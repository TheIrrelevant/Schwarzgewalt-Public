/**
 * @file capture-walker-snapshot unit tests — promise wrapper around walker:capture postMessage
 * @module engine/custom-component/phase3-content/capture-walker-snapshot.test
 * @category test
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.3.c — covers happy path, timeout, error response, requestId filter.
 *              Uses a hand-built window mock instead of jsdom so the test runs under
 *              `environment: 'node'`.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { captureWalkerSnapshot } from './capture-walker-snapshot'
import type { WalkerCaptureResult } from './walker-types'

interface MockWindow {
  listeners: ((event: { data: unknown }) => void)[]
  addEventListener: (type: string, fn: (event: { data: unknown }) => void) => void
  removeEventListener: (type: string, fn: (event: { data: unknown }) => void) => void
  setTimeout: (fn: () => void, ms: number) => number
  clearTimeout: (id: number) => void
  reply: (data: unknown) => void
}

function installMockWindow(): MockWindow {
  const listeners: MockWindow['listeners'] = []
  const timers = new Map<number, ReturnType<typeof setTimeout>>()
  let nextTimerId = 1
  const mock: MockWindow = {
    listeners,
    addEventListener: (type, fn) => {
      if (type === 'message') listeners.push(fn)
    },
    removeEventListener: (_type, fn) => {
      const idx = listeners.indexOf(fn)
      if (idx >= 0) listeners.splice(idx, 1)
    },
    setTimeout: (fn, ms) => {
      const id = nextTimerId++
      const handle = setTimeout(fn, ms)
      timers.set(id, handle)
      return id
    },
    clearTimeout: (id) => {
      const handle = timers.get(id)
      if (handle !== undefined) {
        clearTimeout(handle)
        timers.delete(id)
      }
    },
    reply: (data) => {
      for (const listener of listeners.slice()) listener({ data })
    },
  }
  ;(globalThis as unknown as { window: MockWindow }).window = mock
  return mock
}

function uninstallMockWindow(): void {
  delete (globalThis as unknown as { window?: MockWindow }).window
}

interface MockContent {
  posted: { data: unknown; origin: string }[]
}

function makeIframe(): { iframe: { contentWindow: Window | null }; content: MockContent } {
  const posted: MockContent['posted'] = []
  const contentWindow = {
    postMessage: (data: unknown, origin: string) => {
      posted.push({ data, origin })
    },
  } as unknown as Window
  return { iframe: { contentWindow }, content: { posted } }
}

describe('captureWalkerSnapshot', () => {
  let mockWindow: MockWindow

  beforeEach(() => {
    mockWindow = installMockWindow()
  })
  afterEach(() => {
    uninstallMockWindow()
  })

  it('resolves when iframe responds with walker:result', async () => {
    const { iframe, content } = makeIframe()
    const result: WalkerCaptureResult = {
      componentName: 'Knob',
      states: [
        {
          stateKey: 'Base',
          root: {} as unknown as WalkerCaptureResult['states'][number]['root'],
        },
      ],
    }
    const promise = captureWalkerSnapshot({
      iframe,
      componentName: 'Knob',
      states: [{ stateKey: 'Base', overrideCss: null }],
      requestId: 'req-1',
      timeoutMs: 1000,
    })
    queueMicrotask(() => {
      mockWindow.reply({ kind: 'walker:result', requestId: 'req-1', result })
    })
    const resolved = await promise
    expect(resolved.componentName).toBe('Knob')
    expect(content.posted).toHaveLength(1)
    expect((content.posted[0].data as { kind: string }).kind).toBe('walker:capture')
  })

  it('rejects when iframe responds with walker:error', async () => {
    const { iframe } = makeIframe()
    const promise = captureWalkerSnapshot({
      iframe,
      componentName: 'X',
      states: [],
      requestId: 'req-err',
      timeoutMs: 1000,
    })
    queueMicrotask(() => {
      mockWindow.reply({ kind: 'walker:error', requestId: 'req-err', message: 'boom' })
    })
    await expect(promise).rejects.toThrow(/boom/)
  })

  it('ignores responses with a different requestId', async () => {
    const { iframe } = makeIframe()
    const promise = captureWalkerSnapshot({
      iframe,
      componentName: 'X',
      states: [],
      requestId: 'req-correct',
      timeoutMs: 100,
    })
    queueMicrotask(() => {
      mockWindow.reply({ kind: 'walker:result', requestId: 'req-other', result: {} })
    })
    await expect(promise).rejects.toThrow(/timed out/)
  })

  it('rejects when contentWindow is null', async () => {
    await expect(
      captureWalkerSnapshot({
        iframe: { contentWindow: null },
        componentName: 'X',
        states: [],
      }),
    ).rejects.toThrow(/contentWindow is null/)
  })

  it('rejects after timeout when no response arrives', async () => {
    const { iframe } = makeIframe()
    const promise = captureWalkerSnapshot({
      iframe,
      componentName: 'X',
      states: [],
      requestId: 'req-slow',
      timeoutMs: 30,
    })
    await expect(promise).rejects.toThrow(/timed out/)
  })
})
