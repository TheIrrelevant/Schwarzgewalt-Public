/**
 * @file Shared page creation utilities for Step 4 executor — use_figma version
 * @module engine/step4/step4-page-utils
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.1 — migrate from sequential bridge calls to use_figma
 */

import type { CallUseFigma } from '../../figma/use-figma-runner'

export function formatPageNumber(value: number): string {
  return String(value).padStart(2, '0')
}

export interface ScannedPage {
  name: string
  id: string
  childCount: number
}

export interface ScanResult {
  existing: Set<string>
  incomplete: Map<string, string>
  nextPageNumber: number
}

/**
 * Scans all Figma pages and returns component names that already have a page
 * matching the "NN -- ComponentName" pattern. Used by continue mode to skip
 * components that were already generated.
 *
 * Also identifies incomplete pages (matching pattern but 0 children) for cleanup.
 */
export async function scanExistingComponentPages(
  callUseFigma: CallUseFigma,
): Promise<ScanResult> {
  const result = await callUseFigma(`
    const pages = figma.root.children;
    const totalPageCount = pages.length;
    const scanned = [];

    for (const page of pages) {
      const name = page.name || '';
      const compMatch = name.match(/^\\d{2,}\\s+(?:--|\\u2014)\\s+(.+)$/);
      if (compMatch && compMatch[1]) {
        scanned.push({ name: compMatch[1].trim(), id: page.id, childCount: page.children.length });
      }
    }

    const nextPageNumber = totalPageCount + 1;
    return json.safe({ scanned, nextPageNumber });
  `, 'Scan existing component pages') as { scanned: ScannedPage[]; nextPageNumber: number }

  const existing = new Set<string>()
  const incomplete = new Map<string, string>()

  for (const page of result.scanned) {
    if (page.childCount > 0) {
      existing.add(page.name)
    } else {
      incomplete.set(page.name, page.id)
    }
  }

  return { existing, incomplete, nextPageNumber: result.nextPageNumber }
}

/**
 * Removes incomplete (empty) component pages so they can be rebuilt.
 */
export async function removeIncompletePages(
  callUseFigma: CallUseFigma,
  pageIds: string[],
): Promise<void> {
  if (pageIds.length === 0) return

  await callUseFigma(`
    const ids = ${JSON.stringify(pageIds)};
    for (const id of ids) {
      const node = figma.getNodeById(id);
      if (node && node.type === 'PAGE') node.remove();
    }
    return json.safe({ removed: ids.length });
  `, 'Remove incomplete component pages')
}

/**
 * Creates a new Figma page with the standard "NN -- ComponentName" format.
 * Called by the main executor (execute-step4.ts), not by tier executors.
 *
 * pageNumber is passed in (tracked by orchestrator) to avoid re-scanning
 * document pages on every call.
 */
export async function createComponentPage(
  callUseFigma: CallUseFigma,
  componentName: string,
  pageNumber: number,
): Promise<{ pageId: string; pageNumber: number }> {
  const pageName = `${formatPageNumber(pageNumber)} \u2014 ${componentName}`

  const result = await callUseFigma(`
    const page = figma.createPage();
    page.name = ${JSON.stringify(pageName)};
    figma.currentPage = page;
    return json.safe({ pageId: page.id });
  `, 'Create component page: ' + componentName) as { pageId: string }

  return { pageId: result.pageId, pageNumber }
}
