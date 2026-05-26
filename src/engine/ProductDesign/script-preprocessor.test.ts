/**
 * @file Product Design script preprocessor tests
 * @module engine/ProductDesign/script-preprocessor.test
 * @category test
 * @depends engine/ProductDesign/asset-resolver
 * @depends engine/ProductDesign/script-preprocessor
 */

import { describe, expect, it } from 'vitest'
import { createProductDesignResolver } from './asset-resolver'
import { preProcessProductDesignScript } from './script-preprocessor'
import type { DiscoveryResult } from './types'

const DISCOVERY: DiscoveryResult = {
  tokens: [
    { name: 'grid/device/desktop', id: 'VariableID:5:2770' },
    { name: 'spacing/space/10', id: 'VariableID:5:2685' },
    { name: 'color/primary/500', id: 'VariableID:5:2559' },
  ],
  textStyles: [{ name: 'H2 Headline', id: 'S:h2,' }],
  icons: [{ name: 'a-arrow-down', id: '3:2102' }],
  components: [
    { name: 'Button', id: '5:1000' },
    { name: 'Button/Size=md, Appearance=primary, Outline=false, State=default', id: '5:6448' },
    { name: 'Card', id: '5:14141' },
    { name: 'Header/Property 1=Expanse', id: '5:15000' },
    { name: 'Footer/Property 1=Expanse', id: '5:16000' },
    { name: 'Navbar/Type=Transparent, State=Default', id: '5:17000' },
    { name: 'Link/Appearance=default, State=default', id: '5:9000' },
    { name: 'TextInput/Size=fill, Appearance=standard, State=default, Monospaced=false', id: '5:9100' },
  ],
}

describe('createProductDesignResolver', () => {
  it('resolves each asset type by semantic name', () => {
    const resolver = createProductDesignResolver(DISCOVERY)

    expect(resolver.resolveToken('spacing/space/10')).toBe('VariableID:5:2685')
    expect(resolver.resolveTextStyle('H2 Headline')).toBe('S:h2,')
    expect(resolver.resolveIcon('a-arrow-down')).toBe('3:2102')
    expect(resolver.resolveComponent('Button')).toBe('5:1000')
    expect(resolver.resolveComponent('Button/Size=md, Appearance=primary, Outline=false, State=default')).toBe('5:6448')
  })
})

describe('preProcessProductDesignScript', () => {
  it('injects runtime binding helpers and discovery maps', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript('await BindToken(section, "paddingTop", "spacing/space/10");', resolver)

    expect(script).toContain('function ResolveToken(name)')
    expect(script).toContain('async function BindToken')
    expect(script).toContain('async function ApplyFill')
    expect(script).toContain('function SetComponentPropertiesByName')
    expect(script).toContain('function ConfigureButton')
    expect(script).toContain('function ConfigureAvatar')
    expect(script).toContain('async function HydrateDesignSystemComponents')
    expect(script).toContain('VariableID:5:2685')
  })

  it('normalizes legacy resolver names to the current API', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript('const id = TokenResolver("spacing/space/10");', resolver)

    expect(script).toContain('const id = ResolveToken("spacing/space/10");')
    expect(script).not.toContain('const id = TokenResolver("spacing/space/10");')
  })

  it('injects component hydration before standard section returns', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript(
      'root.appendChild(section);\\nreturn JSON.stringify({ id: section.id, name: section.name });',
      resolver,
    )

    expect(script).toContain('const __pdHydration = await HydrateDesignSystemComponents(section);')
    expect(script).toContain('const __pdResult = __pdHydration.components.root || section;')
    expect(script.indexOf('const __pdHydration = await HydrateDesignSystemComponents(section);')).toBeLessThan(
      script.indexOf('return JSON.stringify({ id: __pdResult.id, name: __pdResult.name });'),
    )
  })

  it('strips hardcoded typography overrides from product templates', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript(
      [
        'heading.fontName = { family: "Inter", style: "Bold" };',
        'heading.fontSize = 36;',
        'heading.lineHeight = { value: 44, unit: "PIXELS" };',
        'heading.letterSpacing = { value: 0, unit: "PIXELS" };',
        'heading.textStyleId = "S:old,";',
        'await ApplyTextStyle(heading, "H2 Headline");',
      ].join('\n'),
      resolver,
    )

    expect(script).not.toContain('heading.fontName =')
    expect(script).not.toContain('heading.fontSize =')
    expect(script).not.toContain('heading.lineHeight =')
    expect(script).not.toContain('heading.letterSpacing =')
    expect(script).not.toContain('heading.textStyleId = "S:old,";')
    expect(script).toContain('await ApplyTextStyle(heading, "H2 Headline");')
  })

  it('hydrates component placeholders through exact component variant names', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript('', resolver)

    expect(script).toContain('const instance = await CreateComponentInstance(placeholder.name);')
    expect(script).toContain('"Button/Size=md, Appearance=primary, Outline=false, State=default":"5:6448"')
    expect(script).toContain('"Card":"5:14141"')
    expect(script).toContain('"Header/Property 1=Expanse":"5:15000"')
    expect(script).toContain('"Footer/Property 1=Expanse":"5:16000"')
    expect(script).toContain('"Navbar/Type=Transparent, State=Default":"5:17000"')
    expect(script).toContain('"Link/Appearance=default, State=default":"5:9000"')
    expect(script).not.toContain('HydrateButtonFrames')
    expect(script).toContain('return Boolean(__pdAssets.components[name])')
    expect(script).toContain("'color/color-dark': 'color/utility/dark'")
    expect(script).toContain("const heading = __pdFindTextByNames(source, ['heading', 'title', 'name'])")
    expect(script).toContain("const secondary = __pdFindTextByNames(source, ['secondary', 'subtitle', 'price', 'role', 'size', 'meta', 'eyebrow'])")
    expect(script).toContain("const description = __pdFindTextByNames(source, ['description', 'desc', 'lead', 'body', 'bio'])")
    expect(script).toContain('primaryActionText: primaryActionText ||')
  })

  it('strips stale frame styling from hydrated component placeholders only', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript(
      [
        'section.paddingTop = ResolveTokenValue("spacing/space/10", 80);',
        'await BindToken(section, "paddingTop", "spacing/space/10");',
        'const btn = figma.createFrame();',
        'btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";',
        'btn.resize(120, 40);',
        'btn.layoutMode = "HORIZONTAL";',
        'btn.paddingLeft = ResolveTokenValue("spacing/space/10", 80);',
        'await BindToken(btn, "paddingLeft", "spacing/space/10");',
        'await ApplyFill(btn, "color/primary/500", { r: 0, g: 0, b: 0 });',
        'section.appendChild(btn);',
        'btn.layoutSizingHorizontal = "FILL";',
        'const btnLabel = figma.createText();',
        'btnLabel.characters = "Download";',
        'btn.appendChild(btnLabel);',
        'const link = figma.createFrame();',
        'link.name = "Link/Appearance=default, State=default";',
        'link.layoutMode = "HORIZONTAL";',
        'link.fills = [];',
        'const linkLabel = figma.createText();',
        'linkLabel.characters = "Learn More";',
        'link.appendChild(linkLabel);',
        'const card = figma.createFrame();',
        'card.name = "Card";',
        'card.paddingLeft = ResolveTokenValue("spacing/space/10", 80);',
        'await ApplyFill(card, "color/primary/500", { r: 0, g: 0, b: 0 });',
        'section.appendChild(card);',
      ].join('\n'),
      resolver,
    )

    expect(script).toContain('section.paddingTop = ResolveTokenValue("spacing/space/10", 80);')
    expect(script).toContain('await BindToken(section, "paddingTop", "spacing/space/10");')
    expect(script).toContain('btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";')
    expect(script).toContain('section.appendChild(btn);')
    // FILL / FIXED on a placeholder must SURVIVE so __pdCopyLayoutSizing can
    // carry the template's sizing intent to the hydrated instance.
    expect(script).toContain('btn.layoutSizingHorizontal = "FILL";')
    expect(script).toContain('btnLabel.characters = "Download";')
    expect(script).not.toContain('btn.layoutMode = "HORIZONTAL";')
    expect(script).not.toContain('btn.resize(120, 40);')
    expect(script).not.toContain('btn.paddingLeft =')
    expect(script).not.toContain('await BindToken(btn, "paddingLeft", "spacing/space/10");')
    expect(script).not.toContain('await ApplyFill(btn, "color/primary/500"')
    expect(script).toContain('link.name = "Link/Appearance=default, State=default";')
    expect(script).toContain('linkLabel.characters = "Learn More";')
    expect(script).not.toContain('link.layoutMode = "HORIZONTAL";')
    expect(script).not.toContain('link.fills = [];')
    expect(script).toContain('card.name = "Card";')
    expect(script).not.toContain('card.paddingLeft =')
    expect(script).not.toContain('await ApplyFill(card, "color/primary/500"')
  })

  it('strips HUG layoutSizing on placeholders (invalid on plain frames) but keeps FILL and FIXED', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript(
      [
        'const card = figma.createFrame();',
        'card.name = "Card";',
        'row.appendChild(card);',
        'card.layoutSizingHorizontal = "FILL";',
        'card.layoutSizingVertical = "HUG";',
        'const btn = figma.createFrame();',
        'btn.name = "Button/Size=md, Appearance=primary, Outline=false, State=default";',
        'section.appendChild(btn);',
        'btn.layoutSizingHorizontal = "HUG";',
        'btn.layoutSizingVertical = "FIXED";',
      ].join('\n'),
      resolver,
    )

    // FILL / FIXED kept (carried to hydrated instance via __pdCopyLayoutSizing)
    expect(script).toContain('card.layoutSizingHorizontal = "FILL";')
    expect(script).toContain('btn.layoutSizingVertical = "FIXED";')
    // HUG stripped — placeholder is a plain frame at execution time and Figma
    // rejects HUG on non-auto-layout, non-text nodes.
    expect(script).not.toContain('card.layoutSizingVertical = "HUG";')
    expect(script).not.toContain('btn.layoutSizingHorizontal = "HUG";')
  })

  it('strips layoutSizing on direct descendants of placeholders (parent is a plain frame)', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript(
      [
        'const card = figma.createFrame();',
        'card.name = "Card";',
        'cardsRow.appendChild(card);',
        'card.layoutSizingHorizontal = "FILL";',
        'const titleRow = figma.createFrame();',
        'titleRow.name = "title-row";',
        'titleRow.layoutMode = "HORIZONTAL";',
        'card.appendChild(titleRow);',
        'titleRow.layoutSizingHorizontal = "FILL";',
        'const desc = figma.createText();',
        'desc.name = "description";',
        'card.appendChild(desc);',
        'desc.layoutSizingHorizontal = "FILL";',
        'const image = figma.createRectangle();',
        'image.name = "image";',
        'card.appendChild(image);',
        'image.layoutSizingHorizontal = "FILL";',
      ].join('\n'),
      resolver,
    )

    // Placeholder's own valid layoutSizing survives.
    expect(script).toContain('card.layoutSizingHorizontal = "FILL";')
    // All direct descendants of the Card placeholder lose their layoutSizing
    // assignments — they would throw at execution time and the descendants
    // are discarded post-hydration anyway.
    expect(script).not.toContain('titleRow.layoutSizingHorizontal = "FILL";')
    expect(script).not.toContain('desc.layoutSizingHorizontal = "FILL";')
    expect(script).not.toContain('image.layoutSizingHorizontal = "FILL";')
  })

  it('leaves layoutSizing on non-placeholder descendants untouched', () => {
    const resolver = createProductDesignResolver(DISCOVERY)
    const script = preProcessProductDesignScript(
      [
        'const row = figma.createFrame();',
        'row.name = "row-1";',
        'row.layoutMode = "HORIZONTAL";',
        'section.appendChild(row);',
        'row.layoutSizingHorizontal = "FILL";',
        'const desc = figma.createText();',
        'desc.name = "description";',
        'row.appendChild(desc);',
        'desc.layoutSizingHorizontal = "FILL";',
      ].join('\n'),
      resolver,
    )

    // row is not a hydrated placeholder (lowercase name, no slash) so neither
    // its own layoutSizing nor that of its descendants is touched.
    expect(script).toContain('row.layoutSizingHorizontal = "FILL";')
    expect(script).toContain('desc.layoutSizingHorizontal = "FILL";')
  })
})
