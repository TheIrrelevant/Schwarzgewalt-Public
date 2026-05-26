/**
 * @file compose-shadow-css unit tests
 * @module engine/custom-component/phase3-content/compose-shadow-css.test
 * @category test
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 -- multi-layer / flat / inset paths + override CSS builder
 */

import { describe, it, expect } from 'vitest'
import { composeShadowCssFromPreset, buildElevationOverrideCss } from './compose-shadow-css'
import type { DiscoveredElevationPreset } from './discover-elevation-tokens'

function v(path: string, value: unknown, resolvedType: 'FLOAT' | 'COLOR' = 'FLOAT') {
  return { id: `VariableID:${path}`, path, leaf: path.split('/').pop()!, resolvedType, value } as const
}

describe('composeShadowCssFromPreset', () => {
  it('returns null for an empty preset', () => {
    const preset: DiscoveredElevationPreset = { presetKey: 'elevation/0', variables: [] }
    expect(composeShadowCssFromPreset(preset)).toBeNull()
  })

  it('returns null when no layer has a color', () => {
    const preset: DiscoveredElevationPreset = {
      presetKey: 'elevation/1',
      variables: [
        v('elevation/1/offset-x', 0),
        v('elevation/1/offset-y', 4),
        v('elevation/1/blur', 8),
      ],
    }
    expect(composeShadowCssFromPreset(preset)).toBeNull()
  })

  it('composes a flat (single-layer) shadow', () => {
    const preset: DiscoveredElevationPreset = {
      presetKey: 'elevation/1',
      variables: [
        v('elevation/1/offset-x', 0),
        v('elevation/1/offset-y', 4),
        v('elevation/1/blur', 8),
        v('elevation/1/spread', 0),
        v('elevation/1/color', { r: 0, g: 0, b: 0, a: 0.25 }, 'COLOR'),
      ],
    }
    expect(composeShadowCssFromPreset(preset)).toBe('0px 4px 8px 0px rgba(0, 0, 0, 0.25)')
  })

  it('composes multi-layer neumorphism (raised)', () => {
    const preset: DiscoveredElevationPreset = {
      presetKey: 'neumorphism/i0/raised/depth-1',
      variables: [
        v('neumorphism/i0/raised/depth-1/layer-0/offset-x', 2),
        v('neumorphism/i0/raised/depth-1/layer-0/offset-y', 2),
        v('neumorphism/i0/raised/depth-1/layer-0/blur', 4),
        v('neumorphism/i0/raised/depth-1/layer-0/color', { r: 0, g: 0, b: 0, a: 1 }, 'COLOR'),
        v('neumorphism/i0/raised/depth-1/layer-1/offset-x', -2),
        v('neumorphism/i0/raised/depth-1/layer-1/offset-y', -2),
        v('neumorphism/i0/raised/depth-1/layer-1/blur', 4),
        v('neumorphism/i0/raised/depth-1/layer-1/color', { r: 1, g: 1, b: 1, a: 1 }, 'COLOR'),
      ],
    }
    const css = composeShadowCssFromPreset(preset)
    expect(css).toBe('2px 2px 4px 0px rgba(0, 0, 0, 1), -2px -2px 4px 0px rgba(255, 255, 255, 1)')
  })

  it('prepends `inset` for inset presets', () => {
    const preset: DiscoveredElevationPreset = {
      presetKey: 'neumorphism/i0/inset/depth-1',
      variables: [
        v('neumorphism/i0/inset/depth-1/layer-0/offset-x', 2),
        v('neumorphism/i0/inset/depth-1/layer-0/offset-y', 2),
        v('neumorphism/i0/inset/depth-1/layer-0/blur', 4),
        v('neumorphism/i0/inset/depth-1/layer-0/color', { r: 0, g: 0, b: 0, a: 1 }, 'COLOR'),
      ],
    }
    expect(composeShadowCssFromPreset(preset)).toBe('inset 2px 2px 4px 0px rgba(0, 0, 0, 1)')
  })

  it('sorts layers by index regardless of variable order in the array', () => {
    const preset: DiscoveredElevationPreset = {
      presetKey: 'p',
      variables: [
        v('p/layer-2/color', { r: 0, g: 1, b: 0, a: 1 }, 'COLOR'),
        v('p/layer-0/color', { r: 1, g: 0, b: 0, a: 1 }, 'COLOR'),
        v('p/layer-1/color', { r: 0, g: 0, b: 1, a: 1 }, 'COLOR'),
      ],
    }
    const css = composeShadowCssFromPreset(preset)
    expect(css).toBe(
      '0px 0px 0px 0px rgba(255, 0, 0, 1), 0px 0px 0px 0px rgba(0, 0, 255, 1), 0px 0px 0px 0px rgba(0, 255, 0, 1)',
    )
  })

  it('skips a layer whose color is missing', () => {
    const preset: DiscoveredElevationPreset = {
      presetKey: 'p',
      variables: [
        v('p/layer-0/color', { r: 0, g: 0, b: 0, a: 1 }, 'COLOR'),
        v('p/layer-1/offset-x', 5),
      ],
    }
    expect(composeShadowCssFromPreset(preset)).toBe('0px 0px 0px 0px rgba(0, 0, 0, 1)')
  })

  it('treats null-valued variables as missing fields (defaults to 0)', () => {
    const preset: DiscoveredElevationPreset = {
      presetKey: 'p',
      variables: [
        { id: 'VariableID:p/layer-0/offset-x', path: 'p/layer-0/offset-x', leaf: 'offset-x', resolvedType: 'FLOAT', value: null },
        v('p/layer-0/offset-y', 4),
        v('p/layer-0/blur', 8),
        v('p/layer-0/color', { r: 0, g: 0, b: 0, a: 0.5 }, 'COLOR'),
      ],
    }
    expect(composeShadowCssFromPreset(preset)).toBe('0px 4px 8px 0px rgba(0, 0, 0, 0.5)')
  })
})

describe('buildElevationOverrideCss', () => {
  it('returns empty string for no overrides', () => {
    expect(buildElevationOverrideCss([])).toBe('')
  })

  it('emits one rule per selector with !important', () => {
    const css = buildElevationOverrideCss([
      { selector: '.card', shadowCss: '0px 4px 8px rgba(0,0,0,0.25)' },
      { selector: '.panel', shadowCss: 'inset 0 0 4px rgba(0,0,0,1)' },
    ])
    expect(css).toContain('.card { box-shadow: 0px 4px 8px rgba(0,0,0,0.25) !important; }')
    expect(css).toContain('.panel { box-shadow: inset 0 0 4px rgba(0,0,0,1) !important; }')
  })
})
