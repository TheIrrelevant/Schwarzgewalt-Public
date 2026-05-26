/**
 * @file figma-interpreter unit tests — eval source against a mock figma global, assert API calls
 * @module engine/custom-component/phase3-content/figma-interpreter.test
 * @category test
 * @last-updated 2026-05-14T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 2 — buildFromSpec produces expected Figma plugin API calls; payload assembler embeds spec
 */

import { describe, it, expect } from 'vitest'
import { FIGMA_INTERPRETER_SOURCE, buildInterpreterPayload } from './figma-interpreter'

interface MockNode {
  type: string
  name: string
  x: number
  y: number
  rotation: number
  opacity: number
  width: number
  height: number
  fills: unknown
  strokes: unknown
  strokeWeight: number
  cornerRadius: number | null
  layoutMode: string | null
  itemSpacing: number
  paddingTop: number
  paddingRight: number
  paddingBottom: number
  paddingLeft: number
  primaryAxisAlignItems: string
  counterAxisAlignItems: string
  children: MockNode[]
  appendChild: (child: MockNode) => void
  resize: (w: number, h: number) => void
  id: string
}

let idCounter = 0

function createMockNode(type: string): MockNode {
  idCounter += 1
  const id = `node-${idCounter}`
  const node: MockNode = {
    type,
    id,
    name: '',
    x: 0,
    y: 0,
    rotation: 0,
    opacity: 1,
    width: 100,
    height: 100,
    fills: undefined,
    strokes: undefined,
    strokeWeight: 1,
    cornerRadius: null,
    layoutMode: null,
    itemSpacing: 0,
    paddingTop: 0,
    paddingRight: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    primaryAxisAlignItems: 'MIN',
    counterAxisAlignItems: 'MIN',
    children: [],
    appendChild(child: MockNode) {
      this.children.push(child)
    },
    resize(w: number, h: number) {
      this.width = w
      this.height = h
    },
  }
  return node
}

interface MockVariable {
  id: string
  name: string
}

function createMockFigma(variables: readonly MockVariable[] = []) {
  const page = createMockNode('PAGE')
  return {
    figma: {
      currentPage: page,
      createFrame: () => createMockNode('FRAME'),
      createRectangle: () => createMockNode('RECTANGLE'),
      createEllipse: () => createMockNode('ELLIPSE'),
      createText: () => createMockNode('TEXT'),
      createNodeFromSvg: (source: string) => {
        const node = createMockNode('VECTOR') as MockNode & { svgSource?: string }
        node.svgSource = source
        return node
      },
      variables: {
        getLocalVariables: () => variables.slice(),
        setBoundVariableForPaint: (paint: object, _field: string, variable: MockVariable) => ({
          ...paint,
          boundVariables: { color: { type: 'VARIABLE_ALIAS', id: variable.id } },
        }),
      },
    },
    page,
  }
}

function withBindingCapableNode(node: MockNode): MockNode & { setBoundVariable: (field: string, variable: MockVariable) => void; bound: Record<string, string> } {
  const bound: Record<string, string> = {}
  ;(node as MockNode & { setBoundVariable: (field: string, variable: MockVariable) => void; bound: Record<string, string> }).setBoundVariable = (
    field: string,
    variable: MockVariable,
  ) => {
    bound[field] = variable.id
  }
  ;(node as MockNode & { setBoundVariable: (field: string, variable: MockVariable) => void; bound: Record<string, string> }).bound = bound
  return node as MockNode & { setBoundVariable: (field: string, variable: MockVariable) => void; bound: Record<string, string> }
}

function evalInterpreterWith(figmaGlobal: unknown): { __schwarzgewaltInterpret: (spec: unknown, parent?: unknown) => { rootId: string } } {
  const factory = new Function('figma', `${FIGMA_INTERPRETER_SOURCE}; return { __schwarzgewaltInterpret: __schwarzgewaltInterpret };`)
  return factory(figmaGlobal)
}

describe('FIGMA_INTERPRETER_SOURCE', () => {
  it('parses as valid JavaScript', () => {
    // If this throws, the source is malformed.
    expect(() => new Function(FIGMA_INTERPRETER_SOURCE)).not.toThrow()
  })

  it('builds a single ellipse spec into a Figma ellipse with fills and size', () => {
    const { figma, page } = createMockFigma()
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    const spec = {
      type: 'ELLIPSE',
      name: 'knob',
      width: 200,
      height: 200,
      x: 10,
      y: 20,
      rotation: 0,
      opacity: 1,
      fills: [{ type: 'SOLID', color: { r: 0, g: 0, b: 0, a: 1 } }],
      strokes: [],
      strokeWeight: null,
      cornerRadius: null,
      text: null,
      layout: null,
      children: [],
    }
    const result = __schwarzgewaltInterpret(spec, page)
    expect(result.rootId).toMatch(/^node-/)
    expect(page.children.length).toBe(1)
    const node = page.children[0]
    expect(node.type).toBe('ELLIPSE')
    expect(node.name).toBe('knob')
    expect(node.width).toBe(200)
    expect(node.height).toBe(200)
    expect(node.x).toBe(10)
    expect(node.y).toBe(20)
    expect(node.fills).toEqual([{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 1 }])
  })

  it('applies rotation and opacity only when non-default', () => {
    const { figma, page } = createMockFigma()
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    const spec = {
      type: 'RECTANGLE',
      name: 'rect',
      width: 100,
      height: 50,
      x: 0,
      y: 0,
      rotation: -38,
      opacity: 0.5,
      fills: [],
      strokes: [],
      strokeWeight: null,
      cornerRadius: null,
      text: null,
      layout: null,
      children: [],
    }
    __schwarzgewaltInterpret(spec, page)
    const node = page.children[0]
    expect(node.rotation).toBe(-38)
    expect(node.opacity).toBe(0.5)
  })

  it('recurses into children and parents them correctly', () => {
    const { figma, page } = createMockFigma()
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    const spec = {
      type: 'FRAME',
      name: 'parent',
      width: 200,
      height: 200,
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      fills: [],
      strokes: [],
      strokeWeight: null,
      cornerRadius: null,
      text: null,
      layout: null,
      children: [
        {
          type: 'RECTANGLE',
          name: 'child-a',
          width: 50,
          height: 50,
          x: 10,
          y: 10,
          rotation: 0,
          opacity: 1,
          fills: [],
          strokes: [],
          strokeWeight: null,
          cornerRadius: null,
          text: null,
          layout: null,
          children: [],
        },
        {
          type: 'ELLIPSE',
          name: 'child-b',
          width: 30,
          height: 30,
          x: 80,
          y: 80,
          rotation: 0,
          opacity: 1,
          fills: [],
          strokes: [],
          strokeWeight: null,
          cornerRadius: null,
          text: null,
          layout: null,
          children: [],
        },
      ],
    }
    __schwarzgewaltInterpret(spec, page)
    expect(page.children.length).toBe(1)
    const parent = page.children[0]
    expect(parent.type).toBe('FRAME')
    expect(parent.children.length).toBe(2)
    expect(parent.children[0].name).toBe('child-a')
    expect(parent.children[1].name).toBe('child-b')
  })

  it('applies layout fields when layout is present', () => {
    const { figma, page } = createMockFigma()
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    const spec = {
      type: 'FRAME',
      name: 'row',
      width: 200,
      height: 50,
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      fills: [],
      strokes: [],
      strokeWeight: null,
      cornerRadius: null,
      text: null,
      layout: {
        mode: 'HORIZONTAL',
        itemSpacing: 12,
        paddingTop: 4,
        paddingRight: 8,
        paddingBottom: 4,
        paddingLeft: 8,
        primaryAlign: 'CENTER',
        counterAlign: 'CENTER',
      },
      children: [],
    }
    __schwarzgewaltInterpret(spec, page)
    const node = page.children[0]
    expect(node.layoutMode).toBe('HORIZONTAL')
    expect(node.itemSpacing).toBe(12)
    expect(node.paddingTop).toBe(4)
    expect(node.paddingRight).toBe(8)
    expect(node.primaryAxisAlignItems).toBe('CENTER')
    expect(node.counterAxisAlignItems).toBe('CENTER')
  })
})

describe('boundVariables', () => {
  it('binds cornerRadius via setBoundVariable when path resolves', () => {
    const variable = { id: 'var-1', name: 'CustomComponents/Knob/Shape/center-corner-radius' }
    const { figma } = createMockFigma([variable])
    const factoryNode = figma.createFrame
    figma.createFrame = () => withBindingCapableNode(factoryNode())
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    const spec = {
      type: 'FRAME',
      name: 'knob',
      width: 100,
      height: 100,
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      fills: [],
      strokes: [],
      strokeWeight: null,
      cornerRadius: 50,
      text: null,
      layout: null,
      children: [],
      boundVariables: { cornerRadius: 'CustomComponents/Knob/Shape/center-corner-radius' },
    }
    __schwarzgewaltInterpret(spec, figma.currentPage)
    const node = figma.currentPage.children[0] as unknown as { bound: Record<string, string>; cornerRadius: number | null }
    expect(node.bound.cornerRadius).toBe('var-1')
  })

  it('binds first fill paint via setBoundVariableForPaint', () => {
    const variable = { id: 'var-2', name: 'CustomComponents/Knob/Color/center-fill' }
    const { figma } = createMockFigma([variable])
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    const spec = {
      type: 'RECTANGLE',
      name: 'r',
      width: 50,
      height: 50,
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      fills: [{ type: 'SOLID', color: { r: 0, g: 0, b: 0, a: 1 } }],
      strokes: [],
      strokeWeight: null,
      cornerRadius: null,
      text: null,
      layout: null,
      children: [],
      boundVariables: { fills: 'CustomComponents/Knob/Color/center-fill' },
    }
    __schwarzgewaltInterpret(spec, figma.currentPage)
    const node = figma.currentPage.children[0]
    const fill = (node.fills as ReadonlyArray<{ boundVariables?: { color: { id: string } } }>)[0]
    expect(fill.boundVariables?.color.id).toBe('var-2')
  })

  it('skips binding silently when variable name not found', () => {
    const { figma } = createMockFigma([])
    const factoryNode = figma.createFrame
    figma.createFrame = () => withBindingCapableNode(factoryNode())
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    const spec = {
      type: 'FRAME',
      name: 'orphan',
      width: 10,
      height: 10,
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      fills: [],
      strokes: [],
      strokeWeight: null,
      cornerRadius: 4,
      text: null,
      layout: null,
      children: [],
      boundVariables: { cornerRadius: 'CustomComponents/Missing/Shape/x-corner-radius' },
    }
    expect(() => __schwarzgewaltInterpret(spec, figma.currentPage)).not.toThrow()
    const node = figma.currentPage.children[0] as unknown as { bound: Record<string, string>; cornerRadius: number | null }
    expect(node.bound.cornerRadius).toBeUndefined()
    expect(node.cornerRadius).toBe(4) // falls back to literal
  })
})

describe('SVG type', () => {
  function svgSpec(overrides: Partial<{ width: number; height: number; svgSource: string; x: number; y: number }> = {}) {
    return {
      type: 'SVG',
      name: 'icon',
      width: 24,
      height: 24,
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
      svgSource: '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h24v24H0z"/></svg>',
      boundVariables: {},
      children: [],
      ...overrides,
    }
  }

  it('routes SVG spec to figma.createNodeFromSvg with the raw source', () => {
    const { figma, page } = createMockFigma()
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    __schwarzgewaltInterpret(svgSpec(), page)
    expect(page.children.length).toBe(1)
    const node = page.children[0] as MockNode & { svgSource?: string }
    expect(node.type).toBe('VECTOR')
    expect(node.svgSource).toContain('<svg')
    expect(node.svgSource).toContain('M0 0h24v24H0z')
  })

  it('resizes the SVG-produced node to the spec dimensions', () => {
    const { figma, page } = createMockFigma()
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    __schwarzgewaltInterpret(svgSpec({ width: 48, height: 32 }), page)
    const node = page.children[0]
    expect(node.width).toBe(48)
    expect(node.height).toBe(32)
  })

  it('applies x / y positioning to the SVG node', () => {
    const { figma, page } = createMockFigma()
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    __schwarzgewaltInterpret(svgSpec({ x: 100, y: 200 }), page)
    const node = page.children[0]
    expect(node.x).toBe(100)
    expect(node.y).toBe(200)
  })

  it('falls back to an empty SVG body when svgSource is missing', () => {
    const { figma, page } = createMockFigma()
    const { __schwarzgewaltInterpret } = evalInterpreterWith(figma)
    __schwarzgewaltInterpret(svgSpec({ svgSource: undefined as unknown as string }), page)
    const node = page.children[0] as MockNode & { svgSource?: string }
    expect(node.svgSource).toContain('<svg')
  })
})

describe('__schwarzgewaltInterpretComponentSet', () => {
  function setupComponentSetMock() {
    const page = createMockNode('PAGE')
    const createdComponents: MockNode[] = []
    const figma = {
      currentPage: page,
      createFrame: () => createMockNode('FRAME'),
      createRectangle: () => createMockNode('RECTANGLE'),
      createEllipse: () => createMockNode('ELLIPSE'),
      createText: () => createMockNode('TEXT'),
      createComponent: () => {
        const c = createMockNode('COMPONENT')
        createdComponents.push(c)
        return c
      },
      combineAsVariants: (variantNodes: MockNode[], parent: MockNode) => {
        const set = createMockNode('COMPONENT_SET')
        for (const variant of variantNodes) set.appendChild(variant)
        parent.appendChild(set)
        return set
      },
      variables: {
        getLocalVariables: () => [],
        setBoundVariableForPaint: (p: object) => p,
      },
    }
    return { figma, page, createdComponents }
  }

  it('emits one component per variant and combines them', () => {
    const { figma, page, createdComponents } = setupComponentSetMock()
    const factory = new Function(
      'figma',
      `${FIGMA_INTERPRETER_SOURCE}; return { __schwarzgewaltInterpretComponentSet: __schwarzgewaltInterpretComponentSet };`,
    )
    const { __schwarzgewaltInterpretComponentSet } = factory(figma)
    const variantSpec = {
      type: 'FRAME',
      name: 'root',
      width: 100,
      height: 100,
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      fills: [],
      strokes: [],
      strokeWeight: null,
      cornerRadius: null,
      text: null,
      layout: null,
      children: [],
    }
    const setSpec = {
      type: 'COMPONENT_SET',
      name: 'Knob',
      stateProperty: 'State',
      variants: [
        { stateKey: 'Base', root: variantSpec },
        { stateKey: 'Hover', root: variantSpec },
      ],
    }
    const result = __schwarzgewaltInterpretComponentSet(setSpec, page)
    expect(createdComponents).toHaveLength(2)
    expect(createdComponents[0].name).toBe('State=Base')
    expect(createdComponents[1].name).toBe('State=Hover')
    expect(result.variantIds).toHaveLength(2)
    expect(result.componentSetId).toMatch(/^node-/)
  })

  it('defaults stateProperty to "State" when omitted', () => {
    const { figma, page, createdComponents } = setupComponentSetMock()
    const factory = new Function(
      'figma',
      `${FIGMA_INTERPRETER_SOURCE}; return { __schwarzgewaltInterpretComponentSet: __schwarzgewaltInterpretComponentSet };`,
    )
    const { __schwarzgewaltInterpretComponentSet } = factory(figma)
    const variantSpec = {
      type: 'FRAME',
      name: 'root',
      width: 10,
      height: 10,
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      fills: [],
      strokes: [],
      strokeWeight: null,
      cornerRadius: null,
      text: null,
      layout: null,
      children: [],
    }
    __schwarzgewaltInterpretComponentSet(
      { type: 'COMPONENT_SET', name: 'X', variants: [{ stateKey: 'Default', root: variantSpec }] },
      page,
    )
    expect(createdComponents[0].name).toBe('State=Default')
  })
})

describe('buildInterpreterPayload', () => {
  it('embeds the spec as a JSON literal in the payload', () => {
    const spec = { type: 'FRAME', name: 'x' }
    const payload = buildInterpreterPayload(spec)
    expect(payload).toContain('__schwarzgewaltInterpret(')
    expect(payload).toContain(JSON.stringify(spec))
    expect(payload).toContain('figma.currentPage')
  })

  it('honors a custom parent selector expression', () => {
    const payload = buildInterpreterPayload({}, { parentSelector: 'figma.getNodeById("999")' })
    expect(payload).toContain('figma.getNodeById("999")')
    expect(payload).not.toMatch(/__schwarzgewaltInterpret\(\{\}, figma\.currentPage\)/)
  })
})
