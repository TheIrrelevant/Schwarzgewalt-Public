/**
 * @file Tests for the main Step 4 orchestration executor
 * @module engine/step4/execute-step4.test
 * @category test
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.2 — update mocks for use_figma page operations
 */

import { describe, expect, it } from 'vitest'
import { INITIAL_WIZARD_STATE } from '../../../types/wizard'
import type { DesignVariableMap } from '../../../types/variables'
import { executeStep4 } from './execute-step4'

describe('executeStep4', () => {
  it('routes Tier 0 primitives and creates pages from the orchestrator', async () => {
    const calls: Array<{ tool: string; params?: Record<string, unknown> }> = []
    let nextId = 0
    let _useFigmaCallCount = 0

    const callFigmaTool = async (tool: string, params?: Record<string, unknown>) => {
      calls.push({ tool, params })

      if (tool === 'use_figma') {
        _useFigmaCallCount++
        const code = (params?.code as string) || ''

        // Pre-flight: fetch variable names
        if (code.includes('helpers.variables.all()') && code.includes('v.name')) {
          return { ok: true, result: [] }
        }

        // scanExistingComponentPages
        if (code.includes('figma.root.children') && code.includes('scanned')) {
          return {
            ok: true,
            result: {
              scanned: [],
              nextPageNumber: 8,
            },
          }
        }

        // Second use_figma call: createComponentPage
        if (code.includes('figma.createPage')) {
          nextId++
          return {
            ok: true,
            result: { pageId: `page-${nextId}` },
          }
        }

        // Default use_figma response
        nextId++
        return { ok: true, result: { id: `node-${nextId}` } }
      }

      if (tool === 'get_local_variables') {
        return {
          ok: true,
          result: [
            { id: 'var-color-light', name: 'color-light' },
            { id: 'var-color-dark', name: 'color-dark' },
            { id: 'var-outline', name: 'outline' },
            { id: 'var-accent-800', name: 'accent-800' },
            { id: 'var-accent-500', name: 'accent-500' },
            { id: 'var-secondary-800', name: 'secondary-800' },
            { id: 'var-secondary-500', name: 'secondary-500' },
            { id: 'var-primary-800', name: 'primary-800' },
            { id: 'var-primary-500', name: 'primary-500' },
            { id: 'var-warning-800', name: 'warning-800' },
            { id: 'var-warning-500', name: 'warning-500' },
            { id: 'var-error-800', name: 'error-800' },
            { id: 'var-error-500', name: 'error-500' },
            { id: 'var-success-800', name: 'success-800' },
            { id: 'var-success-500', name: 'success-500' },
            { id: 'var-info-800', name: 'info-800' },
            { id: 'var-info-500', name: 'info-500' },
            { id: 'var-neutral-800', name: 'neutral-800' },
            { id: 'var-neutral-500', name: 'neutral-500' },
            { id: 'var-space-1', name: 'spacing/space/1' },
            { id: 'var-space-2', name: 'spacing/space/2' },
          ],
        }
      }
      if (tool === 'scan_nodes_by_types') {
        return { ok: true, result: { matchingNodes: [{ id: 'vector-child-1', type: 'VECTOR' }], count: 1 } }
      }
      if (tool === 'get_document_info') {
        return {
          ok: true,
          result: {
            pages: [
              { id: 'page-1', name: 'Page 1' },
              { id: 'page-2', name: 'Icon Library' },
              { id: 'page-3', name: '01 -- Color Palette' },
              { id: 'page-4', name: '02 -- Typography' },
              { id: 'page-5', name: '03 -- Elevation' },
              { id: 'page-6', name: '04 -- Iconography' },
              { id: 'page-7', name: '05 -- Grid System' },
            ],
          },
        }
      }
      if (tool === 'get_node_info') {
        return { ok: true, result: { children: [{ id: 'vector-child-1', type: 'VECTOR' }] } }
      }
      if (tool === 'add_component_property') {
        nextId += 1
        return { ok: true, result: { propertyId: `prop-${nextId}` } }
      }
      if (tool === 'get_styles') {
        return {
          ok: true,
          result: [
            { id: 'style-h2', name: 'H2 Headline' },
            { id: 'style-h4', name: 'H4 Headline' },
            { id: 'style-b2', name: 'B2 Regular' },
            { id: 'style-b3', name: 'B3 Regular' },
            { id: 'style-l1', name: 'L1 Medium' },
            { id: 'style-l2', name: 'L2 Medium' },
            { id: 'style-l3', name: 'L3 Medium' },
          ],
        }
      }
      nextId += 1
      return { ok: true, result: { id: `node-${nextId}` } }
    }

    const result = await executeStep4(
      {
        ...INITIAL_WIZARD_STATE,
        selectedComponents: ['badge'],
      },
      {} as DesignVariableMap,
      callFigmaTool,
    )

    expect(result.tiers).toHaveLength(1)
    expect(result.tiers[0]?.tier).toBe('tier-0')

    // Orchestrator uses use_figma for page scan + page creation
    const useFigmaCalls = calls.filter((c) => c.tool === 'use_figma')
    expect(useFigmaCalls.length).toBeGreaterThanOrEqual(2)

    // First use_figma call: scan existing pages
    const scanCall = useFigmaCalls[0]
    expect((scanCall?.params?.code as string)).toContain('figma.root.children')

    // Second use_figma call: create page with correct name
    const createCall = useFigmaCalls[1]
    expect((createCall?.params?.code as string)).toContain('08 \u2014 Badge')
  })
})
