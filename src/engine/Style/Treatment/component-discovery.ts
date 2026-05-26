/**
 * @file Discovers Figma component sets and normalizes keys
 * @module engine/Style/Treatment/component-discovery
 * @category engine
 * @depends engine/Style/Theme/types
 */

import type { CallFigmaTool } from './types'
import { makeCallUseFigma } from '../../figma/use-figma-runner'

export interface ComponentSetInfo {
  readonly id: string
  readonly name: string
  readonly key: string
}

const DISCOVERY_SCRIPT = `
  const sets = figma.root.findAllWithCriteria({ types: ['COMPONENT_SET'] });
  const out = [];
  for (const cs of sets) {
    out.push({ id: cs.id, name: cs.name });
  }
  // Also include standalone COMPONENT nodes (Card, AppBar) NOT inside a COMPONENT_SET
  // and NOT on icon pages (Lucide library leaks ~2000 lowercase icon names otherwise).
  const allComps = figma.root.findAllWithCriteria({ types: ['COMPONENT'] });
  for (const c of allComps) {
    if (c.parent && c.parent.type === 'COMPONENT_SET') continue;
    let pageName = '';
    let cur = c.parent;
    while (cur) {
      if (cur.type === 'PAGE') { pageName = cur.name.toLowerCase(); break; }
      cur = cur.parent;
    }
    if (pageName.indexOf('icon') !== -1) continue;
    out.push({ id: c.id, name: c.name });
  }
  return out;
`

export function componentKeyToSnake(name: string): string {
  return name.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase()
}

export function parseComponentSets(raw: unknown): ComponentSetInfo[] {
  let data = raw
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return [] }
  }
  // Accept either a bare array (use_figma return) or { sets: [...] } envelope (legacy assets tool).
  let sets: unknown[]
  if (Array.isArray(data)) {
    sets = data
  } else if (data && typeof data === 'object') {
    const candidate = (data as Record<string, unknown>)['sets']
    sets = Array.isArray(candidate) ? candidate : []
  } else {
    return []
  }

  return sets.map(s => {
    const entry = s as Record<string, unknown>
    const name = String(entry['name'] ?? '')
    return {
      id: String(entry['id'] ?? ''),
      name,
      key: componentKeyToSnake(name),
    }
  }).filter(s => s.id && s.name)
}

export async function discoverComponentSets(
  callFigmaTool: CallFigmaTool,
): Promise<ComponentSetInfo[]> {
  try {
    const callUseFigma = makeCallUseFigma(callFigmaTool)
    const result = await callUseFigma(DISCOVERY_SCRIPT, 'Discover component sets')
    return parseComponentSets(result)
  } catch {
    return []
  }
}
