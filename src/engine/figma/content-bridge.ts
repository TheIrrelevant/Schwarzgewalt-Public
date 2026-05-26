/**
 * @file Content phase bridge orchestrator — discovery + apply via use_figma
 * @module engine/figma/content-bridge
 * @category engine
 * @depends src/engine/figma/slot-classifier.ts
 * @depends src/types/content.ts
 */

import type { Slot, SlotTree, SlotValue } from '../../types/content'
import type { NodeSnapshot } from './slot-classifier'
import { classifySection } from './slot-classifier'

export interface FigmaApiResponse {
  readonly ok: boolean
  readonly result?: unknown
  readonly error?: string
}

export type FigmaToolCaller = (
  tool: string,
  params?: Record<string, unknown>,
) => Promise<FigmaApiResponse>

interface MutationText {
  readonly kind: 'text'
  readonly nodeId: string
  readonly value: string
}

interface MutationInstanceText {
  readonly kind: 'instance-text'
  readonly nodeId: string
  readonly propertyKey: string
  readonly value: string
}

interface MutationImage {
  readonly kind: 'image'
  readonly nodeId: string
  readonly base64: string
}

interface MutationInstanceIcon {
  readonly kind: 'instance-icon'
  readonly nodeId: string
  readonly propertyKey: string
  readonly value: string
}

interface MutationVisibility {
  readonly kind: 'node-visibility'
  readonly nodeId: string
  readonly value: boolean
}

interface MutationNodeIcon {
  readonly kind: 'node-icon'
  readonly nodeId: string
  readonly value: string
}

type Mutation = MutationText | MutationInstanceText | MutationImage | MutationInstanceIcon | MutationVisibility | MutationNodeIcon

const IMAGE_VALUE_PREFIX = 'data:image/'

interface ApplyResult {
  readonly applied: number
  readonly errors: readonly { nodeId: string; error: string }[]
}

export function buildDiscoveryScript(sectionNodeId: string): string {
  return `
    const root = figma.getNodeById(${JSON.stringify(sectionNodeId)});
    if (!root) throw new Error('Section node not found: ' + ${JSON.stringify(sectionNodeId)});
    function snapshot(node) {
      const out = { id: node.id, type: node.type, name: node.name };
      if (node.type === 'TEXT') {
        out.characters = node.characters;
      }
      if (node.type === 'INSTANCE') {
        const cp = node.componentProperties || {};
        const acc = {};
        for (const key of Object.keys(cp)) {
          const entry = cp[key];
          if (!entry) continue;
          acc[key] = { type: entry.type, value: entry.value };
        }
        out.componentProperties = acc;
        out.visible = node.visible !== false;
        if (node.mainComponent && node.mainComponent.id) {
          out.mainComponentId = node.mainComponent.id;
        }
      }
      if (node.type === 'RECTANGLE' || node.type === 'FRAME' || node.type === 'ELLIPSE') {
        const fills = Array.isArray(node.fills) ? node.fills : [];
        if (fills.length === 0) {
          out.fillKind = 'none';
        } else {
          const t = fills[0] && fills[0].type;
          out.fillKind = t === 'IMAGE' ? 'image' : t === 'SOLID' ? 'solid' : 'other';
        }
      }
      if ('children' in node && node.children) {
        out.children = node.children.map(snapshot);
      }
      return out;
    }
    return JSON.stringify(snapshot(root));
  `
}

export function buildApplyScript(mutations: readonly Mutation[]): string {
  const payload = JSON.stringify(mutations)
  return `
    const mutations = ${payload};
    const errors = [];
    let applied = 0;
    for (const m of mutations) {
      try {
        const node = figma.getNodeById(m.nodeId);
        if (!node) { errors.push({ nodeId: m.nodeId, error: 'Node not found' }); continue; }
        if (m.kind === 'text') {
          if (node.type !== 'TEXT') { errors.push({ nodeId: m.nodeId, error: 'Not a TEXT node' }); continue; }
          const fontName = node.fontName;
          if (fontName === figma.mixed) {
            const first = node.getRangeFontName(0, 1);
            await figma.loadFontAsync(first);
          } else {
            await figma.loadFontAsync(fontName);
          }
          node.characters = String(m.value);
          applied++;
        } else if (m.kind === 'instance-text') {
          if (node.type !== 'INSTANCE') { errors.push({ nodeId: m.nodeId, error: 'Not an INSTANCE node' }); continue; }
          node.setProperties({ [m.propertyKey]: String(m.value) });
          applied++;
        } else if (m.kind === 'instance-icon') {
          if (node.type !== 'INSTANCE') { errors.push({ nodeId: m.nodeId, error: 'Not an INSTANCE node' }); continue; }
          // Resolve component key → component node, then setProperties with the node id.
          // Figma INSTANCE_SWAP setProperties expects the swapped component's id (not key).
          let componentId = m.value;
          if (componentId.indexOf(':') === -1) {
            // value is a component key — import to get id
            try {
              const imported = await figma.importComponentByKeyAsync(m.value);
              componentId = imported.id;
            } catch (e) {
              errors.push({ nodeId: m.nodeId, error: 'Icon import failed: ' + (e && e.message ? e.message : String(e)) });
              continue;
            }
          }
          node.setProperties({ [m.propertyKey]: componentId });
          applied++;
        } else if (m.kind === 'node-visibility') {
          node.visible = m.value;
          applied++;
        } else if (m.kind === 'node-icon') {
          if (node.type !== 'INSTANCE') { errors.push({ nodeId: m.nodeId, error: 'Not an INSTANCE node' }); continue; }
          let target = await figma.getNodeByIdAsync(m.value);
          if (!target || (target.type !== 'COMPONENT' && target.type !== 'COMPONENT_SET')) {
            errors.push({ nodeId: m.nodeId, error: 'Target component not found: ' + m.value });
            continue;
          }
          if (target.type === 'COMPONENT_SET') {
            target = target.defaultVariant || target.children[0];
          }
          if (!target || target.type !== 'COMPONENT') {
            errors.push({ nodeId: m.nodeId, error: 'Target resolved to non-COMPONENT node' });
            continue;
          }
          node.swapComponent(target);
          applied++;
        } else if (m.kind === 'image') {
          if (node.type !== 'RECTANGLE' && node.type !== 'FRAME' && node.type !== 'ELLIPSE') {
            errors.push({ nodeId: m.nodeId, error: 'Image mutation requires RECTANGLE/FRAME/ELLIPSE, got ' + node.type });
            continue;
          }
          const bin = atob(m.base64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const image = figma.createImage(bytes);
          node.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: 'FILL' }];
          applied++;
        } else {
          errors.push({ nodeId: m.nodeId, error: 'Unsupported mutation kind: ' + m.kind });
        }
      } catch (e) {
        errors.push({ nodeId: m.nodeId, error: e && e.message ? e.message : String(e) });
      }
    }
    return json.safe({ applied, errors });
  `
}

export function planMutations(slotTree: SlotTree, values: Readonly<Record<string, SlotValue>>): Mutation[] {
  const mutations: Mutation[] = []
  for (const slot of slotTree.slots) {
    const raw = values[slot.id]
    if (raw === undefined) continue
    const mutation = mutationFromSlot(slot, raw)
    if (mutation !== null) mutations.push(mutation)
  }
  return mutations
}

function mutationFromSlot(slot: Slot, value: SlotValue): Mutation | null {
  if (slot.kind === 'text') {
    if (typeof value !== 'string') return null
    if (value.trim() === '') return null
    return { kind: 'text', nodeId: slot.nodeId, value }
  }
  if (slot.kind === 'instance-text') {
    if (typeof value !== 'string') return null
    if (value.trim() === '') return null
    return { kind: 'instance-text', nodeId: slot.nodeId, propertyKey: slot.propertyKey, value }
  }
  if (slot.kind === 'image') {
    if (typeof value !== 'string') return null
    if (!value.startsWith(IMAGE_VALUE_PREFIX)) return null
    const base64 = extractBase64Payload(value)
    if (base64 === null) return null
    return { kind: 'image', nodeId: slot.nodeId, base64 }
  }
  if (slot.kind === 'instance-icon') {
    if (typeof value !== 'string') return null
    if (value.trim() === '') return null
    return { kind: 'instance-icon', nodeId: slot.nodeId, propertyKey: slot.propertyKey, value }
  }
  if (slot.kind === 'node-visibility') {
    if (typeof value !== 'boolean') return null
    if (value === slot.current) return null
    return { kind: 'node-visibility', nodeId: slot.nodeId, value }
  }
  if (slot.kind === 'node-icon') {
    if (typeof value !== 'string') return null
    if (value.trim() === '') return null
    if (value === slot.current) return null
    return { kind: 'node-icon', nodeId: slot.nodeId, value }
  }
  return null
}

function extractBase64Payload(dataUrl: string): string | null {
  const commaIdx = dataUrl.indexOf(',')
  if (commaIdx === -1) return null
  const payload = dataUrl.slice(commaIdx + 1).trim()
  return payload.length > 0 ? payload : null
}

export async function discoverSectionSlots(
  figmaNodeId: string,
  call: FigmaToolCaller,
): Promise<SlotTree> {
  const code = buildDiscoveryScript(figmaNodeId)
  const response = await call('use_figma', {
    code,
    description: `Discover content slots for section ${figmaNodeId}`,
  })
  if (!response.ok) {
    throw new Error(response.error ?? 'Discovery failed')
  }
  const raw = response.result
  let snapshot: NodeSnapshot
  if (typeof raw === 'string') {
    try {
      snapshot = JSON.parse(raw) as NodeSnapshot
    } catch (err) {
      throw new Error('Discovery returned unparseable JSON: ' + (err instanceof Error ? err.message : String(err)))
    }
  } else if (raw && typeof raw === 'object') {
    snapshot = raw as NodeSnapshot
  } else {
    throw new Error('Discovery returned invalid node snapshot')
  }
  if (typeof snapshot.id !== 'string') {
    throw new Error('Discovery snapshot missing root id')
  }
  return classifySection(snapshot)
}

export interface IconLibraryEntry {
  readonly id: string
  readonly name: string
}

export async function fetchIconLibrary(call: FigmaToolCaller): Promise<IconLibraryEntry[]> {
  const code = `
    const out = [];
    const pages = figma.root.children;
    for (const page of pages) {
      if (!page || !page.name) continue;
      const isIconPage = /icon/i.test(page.name);
      if (!isIconPage) continue;
      const stack = [page];
      while (stack.length > 0) {
        const node = stack.pop();
        if (!node) continue;
        if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET') {
          out.push({ id: node.id, name: node.name });
        }
        if ('children' in node && node.children) {
          for (const c of node.children) stack.push(c);
        }
      }
    }
    return JSON.stringify(out);
  `
  const response = await call('use_figma', { code, description: 'Fetch icon library' })
  if (!response.ok) {
    throw new Error(response.error ?? 'Icon library fetch failed')
  }
  const raw = response.result
  let parsed: IconLibraryEntry[]
  if (typeof raw === 'string') {
    parsed = JSON.parse(raw) as IconLibraryEntry[]
  } else if (Array.isArray(raw)) {
    parsed = raw as IconLibraryEntry[]
  } else {
    throw new Error('Icon library returned unexpected shape')
  }
  return parsed.filter((e) => typeof e.id === 'string' && typeof e.name === 'string')
}

export async function applySectionContent(
  figmaNodeId: string,
  slotTree: SlotTree,
  values: Readonly<Record<string, SlotValue>>,
  call: FigmaToolCaller,
): Promise<ApplyResult> {
  const mutations = planMutations(slotTree, values)
  if (mutations.length === 0) {
    return { applied: 0, errors: [] }
  }
  const code = buildApplyScript(mutations)
  const response = await call('use_figma', {
    code,
    description: `Apply ${mutations.length} content mutation(s) to section ${figmaNodeId}`,
  })
  if (!response.ok) {
    throw new Error(response.error ?? 'Apply failed')
  }
  const result = response.result as ApplyResult | undefined
  if (!result || typeof result.applied !== 'number') {
    throw new Error('Apply returned invalid result')
  }
  if (result.errors.length > 0) {
    const summary = result.errors.map((e) => `${e.nodeId}: ${e.error}`).join('; ')
    throw new Error(`Apply partially failed: ${summary}`)
  }
  return result
}
