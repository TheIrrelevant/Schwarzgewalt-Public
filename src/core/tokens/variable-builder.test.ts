/**
 * @file Tests for Figma variable builder
 * @module core/tokens/variable-builder.test
 * @category test
 *
 * Variable Builder Tests — Color Validation & Translation
 *
 * Tests for isColorString(), buildDesignTranslation(), and color format validation.
 * CRITICAL: Ensures NO rgba() or hsla() values pass through to Figma variables.
 * @last-updated 2026-03-06T16:05:19Z
 * @last-model gpt-5-codex
 * @last-change edited
 * @last-updated 2026-03-06T16:43:33Z
 * @last-model gpt-5-codex
 * @last-change edited
 */

import { describe, it, expect } from 'vitest'
import { buildDesignTranslation, buildDesignVariables } from './variable-builder'
import type { SystemTokenMap } from '../../types/system-tokens'

describe('isColorString validation (via buildDesignTranslation)', () => {
  it('accepts #RRGGBB hex format', () => {
    const tokens: SystemTokenMap = {
      'test-color': '#222121',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('test-color')
    expect(result.variables['test-color']?.$type).toBe('color')
  })

  it('accepts #RRGGBBAA hex format', () => {
    const tokens: SystemTokenMap = {
      'test-color-alpha': '#22212180',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('test-color-alpha')
    expect(result.variables['test-color-alpha']?.$type).toBe('color')
  })

  it('accepts #RGB short hex format', () => {
    const tokens: SystemTokenMap = {
      'test-short': '#FFF',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('test-short')
    expect(result.variables['test-short']?.$type).toBe('color')
  })

  it('accepts transparent keyword', () => {
    const tokens: SystemTokenMap = {
      'test-transparent': 'transparent',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('test-transparent')
    expect(result.variables['test-transparent']?.$type).toBe('color')
  })

  it('REJECTS rgba() values (CRITICAL)', () => {
    const tokens: SystemTokenMap = {
      'test-rgba': 'rgba(34, 33, 33, 0.5)',
    }
    const result = buildDesignTranslation(tokens)

    // rgba() should be treated as string, NOT color
    expect(result.variables['test-rgba']?.$type).not.toBe('color')
    expect(result.variables['test-rgba']?.$type).toBe('string')
  })

  it('REJECTS hsla() values (CRITICAL)', () => {
    const tokens: SystemTokenMap = {
      'test-hsla': 'hsla(0, 0%, 13%, 0.5)',
    }
    const result = buildDesignTranslation(tokens)

    // hsla() should be treated as string, NOT color
    expect(result.variables['test-hsla']?.$type).not.toBe('color')
    expect(result.variables['test-hsla']?.$type).toBe('string')
  })

  it('REJECTS rgb() values', () => {
    const tokens: SystemTokenMap = {
      'test-rgb': 'rgb(34, 33, 33)',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.variables['test-rgb']?.$type).not.toBe('color')
    expect(result.variables['test-rgb']?.$type).toBe('string')
  })

  it('REJECTS hsl() values', () => {
    const tokens: SystemTokenMap = {
      'test-hsl': 'hsl(0, 0%, 13%)',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.variables['test-hsl']?.$type).not.toBe('color')
    expect(result.variables['test-hsl']?.$type).toBe('string')
  })
})

describe('buildDesignTranslation', () => {
  it('accepts shadow color tokens (hex+alpha)', () => {
    const tokens: SystemTokenMap = {
      'shadow-0': '#00000000',
      'shadow-10': '#0000001A',
      'shadow-50': '#00000080',
      'shadow-color': '#000000',
      'primary': '#222121',
    }
    const result = buildDesignTranslation(tokens)

    // shadow-0, shadow-10, shadow-50 are now hex+alpha colors — should be ACCEPTED
    expect(result.acceptedTokens).toContain('shadow-0')
    expect(result.acceptedTokens).toContain('shadow-10')
    expect(result.acceptedTokens).toContain('shadow-50')
    expect(result.variables['shadow-0']?.$type).toBe('color')
    expect(result.variables['shadow-10']?.$type).toBe('color')

    // shadow-color should still be ACCEPTED
    expect(result.acceptedTokens).toContain('shadow-color')
    expect(result.acceptedTokens).toContain('primary')
  })

  it('accepts elevation tokens as W3C DTCG shadow composites', () => {
    const tokens: SystemTokenMap = {
      'elevation-0': { offsetX: 0, offsetY: 0, blur: 0, spread: 0, color: 'transparent' },
      'elevation-1': { offsetX: 0, offsetY: 2, blur: 4, spread: 0, color: '#00000026' },
      'primary': '#222121',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('elevation-0')
    expect(result.acceptedTokens).toContain('elevation-1')
    expect(result.variables['elevation-1']?.$type).toBe('shadow')
    expect(result.acceptedTokens).toContain('primary')
  })

  it('accepts responsive breakpoints as number variables', () => {
    const tokens: SystemTokenMap = {
      'breakpoint-xs': 0,
      'breakpoint-sm': 600,
      'primary': '#222121',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('breakpoint-xs')
    expect(result.acceptedTokens).toContain('breakpoint-sm')
    expect(result.variables['breakpoint-xs']?.$type).toBe('number')
    expect(result.variables['breakpoint-sm']?.$type).toBe('number')
    expect(result.acceptedTokens).toContain('primary')
  })

  it('accepts responsive container tokens as number variables', () => {
    const tokens: SystemTokenMap = {
      'container-sm': 640,
      'container-md': 768,
      'primary-500': '#3B82F6',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('container-sm')
    expect(result.acceptedTokens).toContain('container-md')
    expect(result.variables['container-sm']?.$type).toBe('number')
    expect(result.variables['container-md']?.$type).toBe('number')
    expect(result.acceptedTokens).toContain('primary-500')
  })

  it('accepts grid tokens as number variables', () => {
    const tokens: SystemTokenMap = {
      'grid-columns': 12,
      'grid-gutter': 16,
      'primary': '#222121',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('grid-columns')
    expect(result.acceptedTokens).toContain('grid-gutter')
    expect(result.variables['grid-columns']?.$type).toBe('number')
    expect(result.variables['grid-gutter']?.$type).toBe('number')
    expect(result.acceptedTokens).toContain('primary')
  })

  it('filters out contrast-min-text but accepts focus-ring tokens', () => {
    const tokens: SystemTokenMap = {
      'contrast-min-text': 4.5,
      'focus-ring-width': 2,
      'focus-ring-offset': 2,
      'focus-ring-color': '#3B82F6',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.rejectedTokens.some(t => t.token === 'contrast-min-text')).toBe(true)

    // focus-ring tokens are now accepted
    expect(result.acceptedTokens).toContain('focus-ring-width')
    expect(result.acceptedTokens).toContain('focus-ring-offset')
    expect(result.acceptedTokens).toContain('focus-ring-color')
  })

  it('accepts valid color tokens', () => {
    const tokens: SystemTokenMap = {
      'primary': '#222121',
      'secondary': '#E2E7E9',
      'accent': '#F9FEFF',
      'error': '#EF4444',
      'success': '#22C55E',
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('primary')
    expect(result.acceptedTokens).toContain('secondary')
    expect(result.acceptedTokens).toContain('accent')
    expect(result.acceptedTokens).toContain('error')
    expect(result.acceptedTokens).toContain('success')
    expect(result.report.rejected).toBe(0)
  })

  it('accepts typography tokens', () => {
    const tokens: SystemTokenMap = {
      'font-heading': 'Warbler',
      'font-body': 'Avenir',
      'font-size-sm': 14,
      'font-weight-bold': 700,
      'line-height-normal': 1.5,
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('font-heading')
    expect(result.acceptedTokens).toContain('font-body')
    expect(result.acceptedTokens).toContain('font-size-sm')
    expect(result.acceptedTokens).toContain('font-weight-bold')
    expect(result.acceptedTokens).toContain('line-height-normal')
  })

  it('accepts spacing tokens', () => {
    const tokens: SystemTokenMap = {
      'space-1': 4,
      'space-2': 8,
      'space-3': 12,
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('space-1')
    expect(result.acceptedTokens).toContain('space-2')
    expect(result.acceptedTokens).toContain('space-3')
  })

  it('accepts shape tokens', () => {
    const tokens: SystemTokenMap = {
      'corner-none': 0,
      'corner-sm': 4,
      'corner-md': 8,
      'corner-lg': 12,
    }
    const result = buildDesignTranslation(tokens)

    expect(result.acceptedTokens).toContain('corner-none')
    expect(result.acceptedTokens).toContain('corner-sm')
    expect(result.acceptedTokens).toContain('corner-md')
    expect(result.acceptedTokens).toContain('corner-lg')
  })

  it('report contains correct totals', () => {
    const tokens: SystemTokenMap = {
      'primary': '#222121',
      'secondary': '#E2E7E9',
      'shadow-0': '#00000000', // accepted (hex+alpha color)
      'breakpoint-xs': 0, // accepted
    }
    const result = buildDesignTranslation(tokens)

    expect(result.report.total).toBe(4)
    expect(result.report.accepted).toBe(4)
    expect(result.report.rejected).toBe(0)
  })

  it('report counts by type correctly', () => {
    const tokens: SystemTokenMap = {
      'primary': '#222121', // color
      'font-heading': 'Warbler', // string
      'space-1': 8, // number
    }
    const result = buildDesignTranslation(tokens)

    expect(result.report.byType.color).toBe(1)
    expect(result.report.byType.string).toBe(1)
    expect(result.report.byType.number).toBe(1)
    expect(result.report.byType.shadow).toBe(0)
  })

  it('report categorizes tokens correctly', () => {
    const tokens: SystemTokenMap = {
      'primary': '#222121', // color category
      'font-heading': 'Warbler', // typography category
      'space-1': 8, // spacing category
      'corner-sm': 4, // shape category
      'grid-gutter': 24, // grid category
    }
    const result = buildDesignTranslation(tokens)

    expect(result.report.byCategory.color).toBeGreaterThan(0)
    expect(result.report.byCategory.typography).toBeGreaterThan(0)
    expect(result.report.byCategory.spacing).toBeGreaterThan(0)
    expect(result.report.byCategory.shape).toBeGreaterThan(0)
    expect(result.report.byCategory.grid).toBeGreaterThan(0)
  })
})

describe('buildDesignVariables', () => {
  it('converts system tokens to DesignVariableMap', () => {
    const tokens: SystemTokenMap = {
      'primary': '#222121',
      'font-heading': 'Warbler',
      'space-1': 8,
    }

    const result = buildDesignVariables(tokens)

    expect(result).toHaveProperty('primary')
    expect(result).toHaveProperty('font-heading')
    expect(result).toHaveProperty('space-1')
  })

  it('creates correct DTCG token structure with $type and $value', () => {
    const tokens: SystemTokenMap = {
      'primary': '#222121',
    }

    const result = buildDesignVariables(tokens)

    expect(result.primary).toEqual({
      $type: 'color',
      $value: '#222121',
      $extensions: {
        schwarzgewalt: {
          category: 'color',
        },
      },
    })
  })

  it('NO variable value contains rgba or hsla (CRITICAL)', () => {
    const tokens: SystemTokenMap = {
      'primary': '#222121',
      'secondary': '#E2E7E9',
      'font-heading': 'Warbler',
      'space-1': 8,
    }

    const result = buildDesignVariables(tokens)
    const jsonStr = JSON.stringify(result)

    // CRITICAL: No CSS color functions should exist in output
    expect(jsonStr).not.toContain('rgba')
    expect(jsonStr).not.toContain('hsla')
  })
})
