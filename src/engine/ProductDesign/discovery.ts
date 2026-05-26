/**
 * @file Discovery — collects all variable, text style, icon, and component name→ID maps from Figma
 * @module engine/ProductDesign/discovery
 * @category engine
 * @depends engine/figma/use-figma-runner
 */

import { makeCallUseFigma } from '../figma/use-figma-runner'
import type { CallFigmaTool, DiscoveryResult, DiscoveryEntry } from './types'

const DISCOVERY_SCRIPT = `
  // --- Variables (tokens) ---
  const allVars = await helpers.variables.all();
  const tokens = [];
  for (const v of allVars) {
    tokens.push({ name: v.name, id: v.id });
  }

  // --- Text Styles ---
  const allTextStyles = figma.getLocalTextStyles();
  const textStyles = [];
  for (const s of allTextStyles) {
    textStyles.push({ name: s.name, id: s.id });
  }

  // --- Components & Icons (single per-page classification) ---
  // A page is an icon page if its name contains "icon"; everything on that page
  // counts as icons. All other pages contribute to components. This prevents the
  // standalone-components scan from picking up icon-page entries (which used to
  // pollute components.json with ~2k icon names plus a few wrapper layers).
  function isIconPageName(name) {
    return (name || '').toLowerCase().includes('icon');
  }

  const components = [];
  const icons = [];

  for (const page of figma.root.children) {
    const pageName = page.name;
    const onIconPage = isIconPageName(pageName);

    if (onIconPage) {
      const standalones = page.findAllWithCriteria({ types: ['COMPONENT'] });
      for (const c of standalones) {
        if (c.parent && c.parent.type === 'COMPONENT_SET') continue;
        icons.push({ name: c.name, id: c.id, pageName });
      }
      continue;
    }

    const componentSets = page.findAllWithCriteria({ types: ['COMPONENT_SET'] });
    for (const cs of componentSets) {
      components.push({ name: cs.name, id: cs.id, pageName });
      for (const child of cs.children) {
        if (child.type === 'COMPONENT') {
          components.push({ name: cs.name + '/' + child.name, id: child.id, pageName });
        }
      }
    }

    const standalones = page.findAllWithCriteria({ types: ['COMPONENT'] });
    for (const c of standalones) {
      if (c.parent && c.parent.type === 'COMPONENT_SET') continue;
      components.push({ name: c.name, id: c.id, pageName });
    }
  }

  return { tokens, textStyles, icons, components };
`

export async function runDiscovery(callFigmaTool: CallFigmaTool): Promise<DiscoveryResult> {
  const callUseFigma = makeCallUseFigma(callFigmaTool)
  const raw = await callUseFigma(DISCOVERY_SCRIPT, 'Discovery — collect all asset name→ID maps', 60_000)

  const result = raw as {
    tokens?: DiscoveryEntry[]
    textStyles?: DiscoveryEntry[]
    icons?: DiscoveryEntry[]
    components?: DiscoveryEntry[]
  }

  return {
    tokens: result.tokens ?? [],
    textStyles: result.textStyles ?? [],
    icons: result.icons ?? [],
    components: result.components ?? [],
  }
}

export async function writeDiscoveryFiles(discovery: DiscoveryResult): Promise<void> {
  const files = [
    { path: 'docs/discovery/tokens.json', data: discovery.tokens },
    { path: 'docs/discovery/text-styles.json', data: discovery.textStyles },
    { path: 'docs/discovery/icons.json', data: discovery.icons },
    { path: 'docs/discovery/components.json', data: discovery.components },
  ]

  const response = await fetch('/api/write-files', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ files: files.map((f) => ({ path: f.path, content: JSON.stringify(f.data, null, 2) })) }),
  })

  if (!response.ok) {
    throw new Error(`Failed to write discovery files: ${response.statusText}`)
  }
}
