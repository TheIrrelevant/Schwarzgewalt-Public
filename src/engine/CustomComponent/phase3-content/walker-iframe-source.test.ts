/**
 * @file walker-iframe-source unit tests — JS string parses, attaches message listener, walks DOM
 * @module engine/custom-component/phase3-content/walker-iframe-source.test
 * @category test
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.3.a — coverage for source parseability + happy path via jsdom-like mocks
 */

import { describe, it, expect } from 'vitest'
import { WALKER_IFRAME_SOURCE } from './walker-iframe-source'

describe('WALKER_IFRAME_SOURCE', () => {
  it('is syntactically valid JavaScript', () => {
    expect(() => new Function(WALKER_IFRAME_SOURCE)).not.toThrow()
  })

  it('attaches a message listener and walks the DOM on walker:capture', () => {
    let listener: ((event: MessageEvent) => void) | null = null
    const posted: unknown[] = []
    const mockWindow = {
      addEventListener: (type: string, fn: (event: MessageEvent) => void) => {
        if (type === 'message') listener = fn
      },
      getComputedStyle: () => ({
        display: 'flex',
        visibility: 'visible',
        backgroundColor: 'rgb(255, 0, 0)',
        borderTopWidth: '0px',
        borderTopStyle: 'none',
        borderTopColor: 'rgb(0,0,0)',
        borderTopLeftRadius: '8px',
        opacity: '1',
        transform: 'none',
        width: '200px',
        height: '100px',
        fontFamily: '"Inter", sans-serif',
        fontSize: '14px',
        fontWeight: '400',
        lineHeight: 'normal',
        letterSpacing: 'normal',
        flexDirection: 'row',
        rowGap: '0px',
        gap: '12px',
        columnGap: '12px',
        paddingTop: '4px',
        paddingRight: '8px',
        paddingBottom: '4px',
        paddingLeft: '8px',
        justifyContent: 'center',
        alignItems: 'center',
      }),
    }
    const rootEl = makeElement({
      tagName: 'DIV',
      classList: ['knob'],
      rect: { left: 0, top: 0, width: 200, height: 100 },
      children: [],
      text: '',
    })
    const mockDocument = {
      body: {
        firstElementChild: rootEl,
        offsetHeight: 100,
      },
      head: { appendChild: () => {} },
      getElementById: () => null,
      createElement: () => ({ id: '', textContent: '' }),
    }

    // Evaluate the source in a controlled scope.
    const factory = new Function('window', 'document', WALKER_IFRAME_SOURCE)
    factory(mockWindow, mockDocument)
    expect(listener).not.toBeNull()

    const source = {
      postMessage: (msg: unknown) => posted.push(msg),
    }
    listener!({
      data: {
        kind: 'walker:capture',
        requestId: 'req-1',
        componentName: 'Knob',
        states: [{ stateKey: 'Base', overrideCss: null }],
      },
      source,
      origin: 'http://localhost',
    } as unknown as MessageEvent)

    expect(posted).toHaveLength(1)
    const response = posted[0] as { kind: string; requestId: string; result: { states: Array<{ stateKey: string }> } }
    expect(response.kind).toBe('walker:result')
    expect(response.requestId).toBe('req-1')
    expect(response.result.states).toHaveLength(1)
    expect(response.result.states[0].stateKey).toBe('Base')
  })

  it('emits walker:error when the capture throws', () => {
    let listener: ((event: MessageEvent) => void) | null = null
    const posted: unknown[] = []
    const mockWindow = {
      addEventListener: (type: string, fn: (event: MessageEvent) => void) => {
        if (type === 'message') listener = fn
      },
      getComputedStyle: () => {
        throw new Error('boom')
      },
    }
    const mockDocument = {
      body: {
        firstElementChild: { tagName: 'DIV', classList: [], children: { length: 0 }, childNodes: [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }), textContent: '' },
        offsetHeight: 0,
      },
      head: { appendChild: () => {} },
      getElementById: () => null,
      createElement: () => ({ id: '', textContent: '' }),
    }
    const factory = new Function('window', 'document', WALKER_IFRAME_SOURCE)
    factory(mockWindow, mockDocument)

    listener!({
      data: {
        kind: 'walker:capture',
        requestId: 'req-x',
        componentName: 'X',
        states: [{ stateKey: 'Base', overrideCss: null }],
      },
      source: { postMessage: (msg: unknown) => posted.push(msg) },
      origin: '*',
    } as unknown as MessageEvent)

    expect(posted).toHaveLength(1)
    const response = posted[0] as { kind: string; message: string }
    expect(response.kind).toBe('walker:error')
    expect(response.message).toContain('boom')
  })

  it('ignores non-walker:capture messages', () => {
    let listener: ((event: MessageEvent) => void) | null = null
    const posted: unknown[] = []
    const mockWindow = {
      addEventListener: (type: string, fn: (event: MessageEvent) => void) => {
        if (type === 'message') listener = fn
      },
      getComputedStyle: () => ({}),
    }
    const mockDocument = { body: { firstElementChild: null }, head: { appendChild: () => {} }, getElementById: () => null, createElement: () => ({}) }
    const factory = new Function('window', 'document', WALKER_IFRAME_SOURCE)
    factory(mockWindow, mockDocument)

    listener!({
      data: { kind: 'something-else' },
      source: { postMessage: (msg: unknown) => posted.push(msg) },
      origin: '*',
    } as unknown as MessageEvent)

    expect(posted).toHaveLength(0)
  })
})

function makeElement(spec: {
  tagName: string
  classList: string[]
  rect: { left: number; top: number; width: number; height: number }
  children: ReturnType<typeof makeElement>[]
  text: string
}): {
  tagName: string
  classList: string[] & { length: number; [index: number]: string }
  children: ReturnType<typeof makeElement>[] & { length: number; [index: number]: ReturnType<typeof makeElement> }
  childNodes: { nodeType: number }[]
  textContent: string
  getBoundingClientRect: () => { left: number; top: number; width: number; height: number }
} {
  return {
    tagName: spec.tagName,
    classList: spec.classList as string[] & { length: number; [index: number]: string },
    children: spec.children as ReturnType<typeof makeElement>[] & { length: number; [index: number]: ReturnType<typeof makeElement> },
    childNodes: spec.children.map(() => ({ nodeType: 1 })),
    textContent: spec.text,
    getBoundingClientRect: () => spec.rect,
  }
}
