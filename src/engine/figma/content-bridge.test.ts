/**
 * @file Content bridge orchestrator tests — verify script builders + discover/apply orchestration
 * @module engine/figma/content-bridge.test
 * @category test
 */

import { describe, it, expect, vi } from 'vitest'
import {
  buildDiscoveryScript,
  buildApplyScript,
  planMutations,
  discoverSectionSlots,
  applySectionContent,
  type FigmaToolCaller,
  type FigmaApiResponse,
} from './content-bridge'
import type { SlotTree } from '../../types/content'

const mockCaller = (impl: (tool: string, params?: Record<string, unknown>) => FigmaApiResponse): FigmaToolCaller => {
  return vi.fn(async (tool, params) => impl(tool, params))
}

describe('buildDiscoveryScript', () => {
  it('embeds the section id as a JSON-escaped literal', () => {
    const script = buildDiscoveryScript('1:42')
    expect(script).toContain('"1:42"')
  })

  it('walks INSTANCE children after collecting componentProperties (header-05 needs raw TEXT inside Navbar)', () => {
    const script = buildDiscoveryScript('x')
    const instanceIdx = script.indexOf("if (node.type === 'INSTANCE')")
    const childWalkIdx = script.indexOf("'children' in node")
    expect(instanceIdx).toBeGreaterThan(0)
    expect(childWalkIdx).toBeGreaterThan(instanceIdx)
    expect(script.slice(instanceIdx, childWalkIdx)).not.toContain('return out')
  })

  it('protects against script-injection in the node id', () => {
    const malicious = '"); throw new Error("pwned'
    const script = buildDiscoveryScript(malicious)
    expect(script).toContain(JSON.stringify(malicious))
    expect(script).not.toContain('throw new Error("pwned')
  })
})

describe('buildApplyScript', () => {
  it('serializes mutations as a JSON literal', () => {
    const muts = [
      { kind: 'text' as const, nodeId: 'n1', value: 'Hello' },
      { kind: 'instance-text' as const, nodeId: 'n2', propertyKey: 'Label', value: 'World' },
    ]
    const script = buildApplyScript(muts)
    expect(script).toContain(JSON.stringify(muts))
  })

  it('includes branches for text and instance-text mutation kinds', () => {
    const script = buildApplyScript([])
    expect(script).toContain("m.kind === 'text'")
    expect(script).toContain("m.kind === 'instance-text'")
  })

  it('handles figma.mixed font via getRangeFontName fallback', () => {
    const script = buildApplyScript([])
    expect(script).toContain('figma.mixed')
    expect(script).toContain('getRangeFontName(0, 1)')
  })
})

describe('planMutations', () => {
  const tree: SlotTree = {
    sectionNodeId: 'sec',
    sectionName: 'header-01',
    slots: [
      { kind: 'text', id: 't1', nodeId: 'tn1', label: 'Heading', current: 'old' },
      { kind: 'instance-text', id: 'i1', nodeId: 'in1', propertyKey: 'Label', label: 'Btn / Label', current: 'click' },
    ],
  }

  it('emits mutations only for slots with values', () => {
    const muts = planMutations(tree, { t1: 'New heading' })
    expect(muts).toEqual([
      { kind: 'text', nodeId: 'tn1', value: 'New heading' },
    ])
  })

  it('skips empty / whitespace-only values (skip default per plan section 7 Q1)', () => {
    const muts = planMutations(tree, { t1: '', i1: '   ' })
    expect(muts).toEqual([])
  })

  it('emits all matched mutations', () => {
    const muts = planMutations(tree, { t1: 'a', i1: 'b' })
    expect(muts).toHaveLength(2)
    expect(muts[1]).toEqual({ kind: 'instance-text', nodeId: 'in1', propertyKey: 'Label', value: 'b' })
  })

  it('skips boolean values for text-typed slots (defensive)', () => {
    const muts = planMutations(tree, { t1: true as unknown as string })
    expect(muts).toEqual([])
  })
})

describe('discoverSectionSlots', () => {
  it('passes the discovery script to use_figma and feeds result through classifier', async () => {
    const snapshotPayload = {
      id: 'sec',
      type: 'FRAME',
      name: 'header-01',
      children: [
        { id: 't1', type: 'TEXT', name: 'heading', characters: 'Hi' },
      ],
    }
    const call = mockCaller((tool) => {
      expect(tool).toBe('use_figma')
      return { ok: true, result: snapshotPayload }
    })
    const tree = await discoverSectionSlots('sec', call)
    expect(tree.sectionName).toBe('header-01')
    expect(tree.slots).toHaveLength(1)
    expect(tree.slots[0].kind).toBe('text')
  })

  it('throws when use_figma returns ok=false', async () => {
    const call = mockCaller(() => ({ ok: false, error: 'no channel' }))
    await expect(discoverSectionSlots('sec', call)).rejects.toThrow(/no channel/)
  })

  it('throws when result is not a valid snapshot', async () => {
    const call = mockCaller(() => ({ ok: true, result: null }))
    await expect(discoverSectionSlots('sec', call)).rejects.toThrow(/invalid node snapshot/)
  })
})

describe('applySectionContent', () => {
  const tree: SlotTree = {
    sectionNodeId: 'sec',
    sectionName: 'header-01',
    slots: [
      { kind: 'instance-text', id: 'i1', nodeId: 'in1', propertyKey: 'Label', label: 'L', current: '' },
    ],
  }

  it('skips the bridge call when there is nothing to apply', async () => {
    const call = mockCaller(() => ({ ok: true, result: { applied: 0, errors: [] } }))
    const out = await applySectionContent('sec', tree, {}, call)
    expect(out).toEqual({ applied: 0, errors: [] })
    expect(call).not.toHaveBeenCalled()
  })

  it('sends mutations and returns ApplyResult on success', async () => {
    const call = mockCaller(() => ({ ok: true, result: { applied: 1, errors: [] } }))
    const out = await applySectionContent('sec', tree, { i1: 'New label' }, call)
    expect(out.applied).toBe(1)
    expect(call).toHaveBeenCalledWith('use_figma', expect.objectContaining({
      code: expect.stringContaining('"New label"'),
    }))
  })

  it('throws an aggregated error when result.errors is non-empty', async () => {
    const call = mockCaller(() => ({ ok: true, result: { applied: 0, errors: [{ nodeId: 'in1', error: 'No prop' }] } }))
    await expect(applySectionContent('sec', tree, { i1: 'x' }, call)).rejects.toThrow(/in1: No prop/)
  })

  it('throws when use_figma rejects', async () => {
    const call = mockCaller(() => ({ ok: false, error: 'disconnected' }))
    await expect(applySectionContent('sec', tree, { i1: 'x' }, call)).rejects.toThrow(/disconnected/)
  })
})
