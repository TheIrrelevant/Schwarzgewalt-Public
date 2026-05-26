/**
 * @file Fixed-layout grid schematic specification builder for Step 3
 * @module engine/step3/schematic-grid
 * @category engine
 * @last-updated 2026-03-07T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added grid schematic builder
 */

import type { DesignVariableMap } from '../../../types/variables'
import type { GridSchematicSpec } from './types'

export function buildGridSchematicSpec(
  _variables: DesignVariableMap,
  position = { x: 6000, y: 0 },
): GridSchematicSpec {
  return {
    pageName: '05 — Grid System',
    frameName: 'Grid System Schematic',
    position,
    header: {
      sectionNumber: '05',
      title: 'Grid System',
      description: 'A 12-column layout system keeps the interface predictable across breakpoints. All spatial values stay on the 8pt grid, including gutter, margin, and documented column widths.',
    },
    columnGrid: {
      title: 'Layout System',
      desktop: {
        id: 'desktop-grid',
        name: '1280px grid',
        frameName: '1280px grid Frame',
        description: '12 columns grid system, 24px gutter.',
        frameWidth: 1260,
        frameHeight: 360,
        columns: 12,
        columnWidth: 64,
        gutter: 24,
        leftMargin: 114,
        rightMargin: 114,
      },
      tablet: {
        id: 'tablet-grid',
        name: '664px grid',
        frameName: '664px grid Frame',
        description: '12 columns grid system, 24px gutter.',
        frameWidth: 664,
        frameHeight: 360,
        columns: 8,
        columnWidth: 56,
        gutter: 24,
        leftMargin: 24,
        rightMargin: 24,
      },
      mobile: {
        id: 'mobile-grid',
        name: '320px grid',
        frameName: '320px grid Frame',
        description: '12 columns grid system, 24px gutter.',
        frameWidth: 344,
        frameHeight: 360,
        columns: 4,
        columnWidth: 56,
        gutter: 24,
        leftMargin: 24,
        rightMargin: 24,
      },
    },
    breakpointBar: {
      title: 'Breakpoints',
      items: [
        { id: 'bp-xs', label: '0', device: 'Portrait phone' },
        { id: 'bp-sm', label: '640px', device: 'Landscape phone' },
        { id: 'bp-md', label: '768px', device: 'Portrait tablet' },
        { id: 'bp-lg', label: '1024px', device: 'Landscape tablet / notebook' },
        { id: 'bp-xl', label: '1280px', device: 'Large desktop' },
      ],
    },
    breakpointTable: {
      title: 'Breakpoint Specs',
      headers: ['SCREEN WIDTH', 'NO. OF COLUMNS', 'SUITABLE FOR DEVICE', 'COLUMN WIDTH'],
      rows: [
        {
          id: 'row-xl',
          screenWidth: 'XL ≥ 1280px',
          columns: '12',
          device: 'Large desktop',
          columnWidth: '64px',
        },
        {
          id: 'row-lg',
          screenWidth: 'LG ≥ 1024px',
          columns: '12',
          device: 'Landscape tablet / notebook',
          columnWidth: '48px',
        },
        {
          id: 'row-md',
          screenWidth: 'MD ≥ 768px',
          columns: '12',
          device: 'Portrait tablet',
          columnWidth: '32px',
        },
      ],
    },
  }
}
