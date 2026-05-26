/**
 * @file Wireframe-style section previews — tag-driven schematic blocks
 * @module components/ui/SectionPreview
 * @category component
 * @depends library/product-design/index
 * @depends library/skills/product-design/_shared/skill-bundle
 * @description
 *   Each block is rendered from the resolved template's tag metadata
 *   (`tone`, `alignment`, `columns`, `has[]`). Falls back to category-level
 *   defaults when no tag is supplied. Unknown categories show a generic
 *   dashed block labelled with the human-readable category name.
 */

import { getCategoryLabel } from '@schwarzgewalt/library/Product Design/index'
import type { TemplateTag } from '@schwarzgewalt/library/Skills/Product Design/_shared/manifest-schema'
import { getTemplateTag } from '@schwarzgewalt/library/Skills/Product Design/_shared/skill-bundle'

function Line({ w = 'w-8', tone = 'light' }: { w?: string; tone?: 'light' | 'dark' }) {
  const cls = tone === 'dark' ? 'bg-bone/40' : 'bg-ash/30'
  return <div className={`${w} h-px ${cls} rounded-full`} />
}

function Box({ className = '', tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const cls = tone === 'dark' ? 'border-bone/30 bg-bone/10' : 'border-ash/20 bg-ash/5'
  return <div className={`rounded-sm border border-dashed ${cls} ${className}`} />
}

function bgFor(tone: 'light' | 'dark' | undefined) {
  return tone === 'dark' ? 'bg-obsidian' : 'bg-bone/[0.03]'
}

function hasComponent(tag: TemplateTag | undefined, name: string): boolean {
  if (tag === undefined || tag.has === undefined) return false
  return tag.has.some((h) => h.component === name)
}

function clampColumns(value: number | undefined, fallback: number, min = 1, max = 6): number {
  const v = value ?? fallback
  return Math.max(min, Math.min(max, v))
}

type Position = 'left' | 'center' | 'middle' | 'right'

interface HasEntry {
  readonly component: string
  readonly position?: Position
}

function groupHasByPosition(tag: TemplateTag | undefined, defaults: Readonly<Record<string, Position>> = {}): Record<Position, string[]> {
  const out: Record<Position, string[]> = { left: [], center: [], middle: [], right: [] }
  if (tag === undefined || tag.has === undefined) return out
  for (const h of tag.has as readonly HasEntry[]) {
    const pos = h.position ?? defaults[h.component] ?? 'left'
    out[pos].push(h.component)
  }
  return out
}

function GlyphFor({ component, tone }: { component: string; tone: 'light' | 'dark' }) {
  switch (component) {
    case 'logo':
      return <Box className="w-4 h-2" tone={tone} />
    case 'nav':
      return (
        <div className="flex gap-1">
          <Line w="w-3" tone={tone} /><Line w="w-3" tone={tone} /><Line w="w-3" tone={tone} />
        </div>
      )
    case 'button':
    case 'register':
    case 'login':
      return <Box className="w-5 h-2" tone={tone} />
    case 'avatar':
      return <div className={`w-2.5 h-2.5 rounded-full ${tone === 'dark' ? 'bg-bone/30' : 'bg-ash/25'}`} />
    case 'image':
    case 'mockup':
      return <Box className="w-12 h-10" tone={tone} />
    case 'heading':
      return <Line w="w-12" tone={tone} />
    case 'lead':
      return <Line w="w-10" tone={tone} />
    case 'icon':
      return <div className={`w-2 h-2 rounded-sm ${tone === 'dark' ? 'bg-bone/30' : 'bg-ash/25'}`} />
    case 'social':
      return (
        <div className="flex gap-0.5">
          <div className={`w-1.5 h-1.5 rounded-full ${tone === 'dark' ? 'bg-bone/40' : 'bg-ash/30'}`} />
          <div className={`w-1.5 h-1.5 rounded-full ${tone === 'dark' ? 'bg-bone/40' : 'bg-ash/30'}`} />
          <div className={`w-1.5 h-1.5 rounded-full ${tone === 'dark' ? 'bg-bone/40' : 'bg-ash/30'}`} />
        </div>
      )
    case 'logos':
      return (
        <div className="flex gap-1">
          <Box className="w-3 h-1.5" tone={tone} /><Box className="w-3 h-1.5" tone={tone} /><Box className="w-3 h-1.5" tone={tone} />
        </div>
      )
    case 'price':
      return <Line w="w-5" tone={tone} />
    case 'meta':
    case 'date':
    case 'label':
      return <Line w="w-4" tone={tone} />
    case 'badge':
    case 'highlight':
      return <Box className="w-3 h-1.5" tone={tone} />
    case 'input':
      return <Box className="w-full h-2.5" tone={tone} />
    case 'link':
      return <Line w="w-4" tone={tone} />
    case 'quote':
      return (
        <div className="flex flex-col gap-0.5">
          <Line w="w-12" tone={tone} /><Line w="w-10" tone={tone} /><Line w="w-8" tone={tone} />
        </div>
      )
    case 'tab':
    case 'tabs':
      return (
        <div className="flex gap-1">
          <Box className="w-4 h-1.5" tone={tone} /><Box className="w-4 h-1.5" tone={tone} /><Box className="w-4 h-1.5" tone={tone} />
        </div>
      )
    case 'chip':
    case 'filter':
      return <Box className="w-5 h-2" tone={tone} />
    case 'dot':
    case 'bullet':
      return <div className={`w-1.5 h-1.5 rounded-full ${tone === 'dark' ? 'bg-bone/40' : 'bg-ash/30'}`} />
    case 'divider':
      return <div className={`w-full h-px ${tone === 'dark' ? 'bg-bone/20' : 'bg-ash/15'}`} />
    case 'video':
      return <Box className="w-12 h-8" tone={tone} />
    case 'count':
    case 'stat':
      return <Line w="w-3" tone={tone} />
    default:
      return null
  }
}

function PositionStack({ items, tone, gap = 'gap-1' }: { items: readonly string[]; tone: 'light' | 'dark'; gap?: string }) {
  if (items.length === 0) return null
  return (
    <div className={`flex flex-col items-start ${gap}`}>
      {items.map((c, i) => <GlyphFor key={`${c}-${i}`} component={c} tone={tone} />)}
    </div>
  )
}

function PositionRow({ items, tone, gap = 'gap-1' }: { items: readonly string[]; tone: 'light' | 'dark'; gap?: string }) {
  if (items.length === 0) return null
  return (
    <div className={`flex items-center ${gap}`}>
      {items.map((c, i) => <GlyphFor key={`${c}-${i}`} component={c} tone={tone} />)}
    </div>
  )
}

function WireHeader({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const groups = groupHasByPosition(tag, { logo: 'left', nav: 'center', button: 'right', login: 'right', register: 'right' })
  return (
    <div className={`h-6 flex items-center justify-between px-2 border-b border-ash/10 ${bgFor(tone)}`}>
      <PositionRow items={groups.left} tone={tone} />
      <PositionRow items={[...groups.center, ...groups.middle]} tone={tone} gap="gap-2" />
      <PositionRow items={groups.right} tone={tone} />
    </div>
  )
}

function WireContent({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const alignment = tag?.alignment ?? 'centered'
  const groups = groupHasByPosition(tag)

  if (alignment === 'split') {
    return (
      <div className={`h-20 flex items-stretch gap-2 px-3 py-2 ${bgFor(tone)}`}>
        <div className="flex-1 flex flex-col justify-center"><PositionStack items={groups.left} tone={tone} /></div>
        <div className="flex-1 flex flex-col items-end justify-center"><PositionStack items={groups.right} tone={tone} /></div>
      </div>
    )
  }

  const centered = [...groups.center, ...groups.middle, ...groups.left, ...groups.right]
  return (
    <div className={`h-16 flex flex-col items-center justify-center gap-1 px-3 ${bgFor(tone)}`}>
      <PositionStack items={centered} tone={tone} />
    </div>
  )
}

const STRUCTURAL_COMPONENTS = new Set<string>(['card', 'item'])

function cardItems(tag: TemplateTag | undefined): string[] {
  if (!tag?.has) return []
  const result: string[] = []
  for (const h of tag.has) {
    const c = h.component
    if (typeof c !== 'string') continue
    if (STRUCTURAL_COMPONENTS.has(c)) continue
    result.push(c)
  }
  return result
}

function WireGrid({ tag, rows = 1, withTitle = false, cellHeight = 'h-10' }: { tag?: TemplateTag; rows?: number; withTitle?: boolean; cellHeight?: string }) {
  const tone = tag?.tone ?? 'light'
  const cols = clampColumns(tag?.columns, 3, 1, 6)
  const cells = Array.from({ length: cols * rows })
  const items = cardItems(tag)
  const gridClass = "grid gap-1.5 px-2 py-2"
  const gridStyle = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }
  return (
    <div className={`flex flex-col gap-1.5 ${bgFor(tone)} py-2`}>
      {withTitle && (
        <div className="flex justify-center"><Line w="w-12" tone={tone} /></div>
      )}
      <div className={gridClass} style={gridStyle}>
        {cells.map((_, i) => (
          <div key={i} className={`flex flex-col items-center gap-1 border border-dashed ${tone === 'dark' ? 'border-bone/20' : 'border-ash/15'} rounded-sm py-1.5 px-1 ${cellHeight}`}>
            {items.length > 0
              ? items.map((c, idx) => <GlyphFor key={`${c}-${idx}`} component={c} tone={tone} />)
              : (<>
                <Box className="w-3 h-3" tone={tone} />
                <Line w="w-6" tone={tone} />
              </>)
            }
          </div>
        ))}
      </div>
    </div>
  )
}

function WireTestimonials({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const alignment = tag?.alignment ?? 'centered'
  const groups = groupHasByPosition(tag, { quote: 'left', lead: 'left', avatar: 'left', image: 'left' })

  if (alignment === 'split') {
    return (
      <div className={`flex items-stretch gap-2 px-3 py-2 ${bgFor(tone)}`}>
        <div className="flex-1 flex flex-col justify-center gap-1"><PositionStack items={groups.left} tone={tone} /></div>
        <div className="flex-1 flex flex-col items-end justify-center gap-1"><PositionStack items={[...groups.center, ...groups.middle, ...groups.right]} tone={tone} /></div>
      </div>
    )
  }

  const cols = clampColumns(tag?.columns, 3, 1, 4)
  const items = cardItems(tag)
  return (
    <div className={`grid gap-1.5 px-2 py-2 ${bgFor(tone)}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className={`flex flex-col gap-1 border border-dashed ${tone === 'dark' ? 'border-bone/20' : 'border-ash/15'} rounded-sm p-1.5`}>
          {items.length > 0
            ? items.map((c, idx) => <GlyphFor key={`${c}-${idx}`} component={c} tone={tone} />)
            : (<>
              <div className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${tone === 'dark' ? 'bg-bone/30' : 'bg-ash/20'}`} />
                <Line w="w-4" tone={tone} />
              </div>
              <Line w="w-full" tone={tone} /><Line w="w-3/4" tone={tone} />
            </>)
          }
        </div>
      ))}
    </div>
  )
}

function WirePricing({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const cols = clampColumns(tag?.columns, 3, 2, 4)
  const items = cardItems(tag)
  return (
    <div className={`grid gap-1.5 px-2 py-2 ${bgFor(tone)}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: cols }).map((_, i) => {
        const isHighlighted = i === Math.floor(cols / 2)
        return (
          <div key={i} className={`flex flex-col items-center gap-1 border border-dashed rounded-sm py-2 px-1 ${isHighlighted ? (tone === 'dark' ? 'border-bone/50 bg-bone/15' : 'border-ash/40 bg-ash/8') : (tone === 'dark' ? 'border-bone/20' : 'border-ash/15')}`}>
            {items.length > 0
              ? items.map((c, idx) => <GlyphFor key={`${c}-${idx}`} component={c} tone={tone} />)
              : (<>
                <Line w="w-4" tone={tone} />
                <Line w="w-6" tone={tone} />
                <Box className="w-6 h-2 mt-1" tone={tone} />
              </>)
            }
          </div>
        )
      })}
    </div>
  )
}

function WireCallToAction({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'dark'
  const alignment = tag?.alignment ?? 'centered'
  const items = cardItems(tag)
  const groups = groupHasByPosition(tag, { heading: 'left', lead: 'left', button: 'right' })

  if (alignment === 'split') {
    return (
      <div className={`flex items-center justify-between gap-2 border-y border-dashed border-ash/15 px-3 py-3 ${bgFor(tone)}`}>
        <div className="flex flex-col gap-1"><PositionStack items={groups.left} tone={tone} /></div>
        <div className="flex items-center gap-1"><PositionRow items={[...groups.center, ...groups.middle, ...groups.right]} tone={tone} /></div>
      </div>
    )
  }

  const justify =
    alignment === 'left' ? 'items-start' :
    alignment === 'right' ? 'items-end' :
    'items-center'

  return (
    <div className={`flex flex-col gap-1.5 border-y border-dashed border-ash/15 px-3 py-3 ${bgFor(tone)} ${justify} justify-center`}>
      {items.length > 0
        ? items.map((c, idx) => <GlyphFor key={`${c}-${idx}`} component={c} tone={tone} />)
        : (<>
          <Line w="w-20" tone={tone} />
          <Line w="w-12" tone={tone} />
          <Box className="w-10 h-3 mt-1" tone={tone} />
        </>)
      }
    </div>
  )
}

function WireFooter({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const cols = clampColumns(tag?.columns, 3, 2, 5)
  const groups = groupHasByPosition(tag, { logo: 'left', social: 'right', meta: 'right', nav: 'center' })
  const showLogo = groups.left.includes('logo') || hasComponent(tag, 'logo')
  const navCount = (groups.left.filter((c) => c === 'nav').length
                  + groups.center.filter((c) => c === 'nav').length
                  + groups.right.filter((c) => c === 'nav').length) || cols
  const navColumns = Math.min(Math.max(navCount, 2), 5)
  const bottomRow = [...groups.right, ...groups.middle].filter((c) => c !== 'logo' && c !== 'nav')

  return (
    <div className={`flex flex-col gap-1.5 px-3 py-2 border-t border-ash/10 ${bgFor(tone)}`}>
      <div className="flex items-start gap-3">
        {showLogo && <Box className="w-3 h-2 mt-0.5" tone={tone} />}
        <div className="flex-1 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${navColumns}, minmax(0, 1fr))` }}>
          {Array.from({ length: navColumns }).map((_, i) => (
            <div key={i} className="flex flex-col gap-0.5">
              <Line w="w-6" tone={tone} /><Line w="w-5" tone={tone} /><Line w="w-4" tone={tone} />
            </div>
          ))}
        </div>
      </div>
      {bottomRow.length > 0 && (
        <div className="flex justify-end pt-1 border-t border-ash/10">
          <PositionRow items={bottomRow} tone={tone} />
        </div>
      )}
    </div>
  )
}

function WireContact({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const alignment = tag?.alignment ?? 'split'
  const groups = groupHasByPosition(tag, { input: 'left', label: 'left', button: 'left', heading: 'left', social: 'right', icon: 'right', meta: 'right', map: 'right', address: 'right' })
  const leftItems = groups.left.length > 0 ? groups.left : (cardItems(tag).length > 0 ? cardItems(tag) : ['heading', 'input', 'input', 'button'])

  if (alignment === 'split') {
    return (
      <div className={`flex items-stretch gap-2 px-3 py-2 ${bgFor(tone)}`}>
        <div className="flex-1 flex flex-col gap-1"><PositionStack items={leftItems} tone={tone} /></div>
        <div className="flex-1 flex flex-col items-end gap-1 justify-center"><PositionStack items={[...groups.center, ...groups.middle, ...groups.right]} tone={tone} /></div>
      </div>
    )
  }

  return (
    <div className={`flex flex-col gap-1 px-3 py-2 ${bgFor(tone)}`}>
      <PositionStack items={leftItems} tone={tone} />
    </div>
  )
}

function WireForms({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const items = cardItems(tag)
  if (items.length === 0) {
    return (
      <div className={`flex flex-col gap-1.5 px-3 py-2 ${bgFor(tone)}`}>
        <Line w="w-10" tone={tone} />
        {Array.from({ length: 3 }).map((_, i) => <Box key={i} className="w-full h-3" tone={tone} />)}
        <div className="flex justify-end"><Box className="w-10 h-3 mt-0.5" tone={tone} /></div>
      </div>
    )
  }
  return (
    <div className={`flex flex-col gap-1.5 px-3 py-2 ${bgFor(tone)}`}>
      {items.map((c, idx) => (
        <div key={`${c}-${idx}`} className={c === 'button' ? 'flex justify-end' : ''}>
          <GlyphFor component={c} tone={tone} />
        </div>
      ))}
    </div>
  )
}

function WireGallery({ tag }: { tag?: TemplateTag }) {
  return <WireGrid tag={tag} rows={2} cellHeight="h-12" />
}

function WireBlog({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const alignment = tag?.alignment ?? 'centered'
  const items = cardItems(tag)

  if (alignment === 'split') {
    const hasImage = items.includes('image') || items.includes('mockup')
    const textItems = items.filter((c) => c !== 'image' && c !== 'mockup')
    return (
      <div className={`h-20 flex items-center gap-2 px-3 py-2 ${bgFor(tone)}`}>
        {hasImage && <Box className="w-16 h-full" tone={tone} />}
        <div className="flex-1 flex flex-col gap-1">
          {textItems.length > 0
            ? textItems.map((c, idx) => <GlyphFor key={`${c}-${idx}`} component={c} tone={tone} />)
            : (<><Line w="w-12" tone={tone} /><Line w="w-10" tone={tone} /><Line w="w-8" tone={tone} /></>)
          }
        </div>
      </div>
    )
  }

  const cols = clampColumns(tag?.columns, 3, 1, 4)
  return (
    <div className={`grid gap-1.5 px-2 py-2 ${bgFor(tone)}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className={`flex flex-col gap-1 border border-dashed ${tone === 'dark' ? 'border-bone/20' : 'border-ash/15'} rounded-sm p-1.5`}>
          {items.length > 0
            ? items.map((c, idx) => <GlyphFor key={`${c}-${idx}`} component={c} tone={tone} />)
            : (<>
              <Box className="w-full h-6" tone={tone} />
              <Line w="w-3/4" tone={tone} />
              <Line w="w-1/2" tone={tone} />
            </>)
          }
        </div>
      ))}
    </div>
  )
}

function WireExperience({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const items = cardItems(tag)
  const rowCount = Math.max(items.length, 3)

  return (
    <div className={`flex flex-col gap-1.5 px-3 py-2 ${bgFor(tone)}`}>
      {Array.from({ length: rowCount }).map((_, i) => {
        const c = items[i] ?? null
        return (
          <div key={i} className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${tone === 'dark' ? 'bg-bone/40' : 'bg-ash/30'}`} />
            {c !== null ? <GlyphFor component={c} tone={tone} /> : <Line w="w-10" tone={tone} />}
          </div>
        )
      })}
    </div>
  )
}

function WireFAQ({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const items = cardItems(tag)
  const itemCount = items.length > 0 ? Math.min(items.length, 5) : 3
  return (
    <div className={`flex flex-col gap-1 px-3 py-2 ${bgFor(tone)}`}>
      {Array.from({ length: itemCount }).map((_, i) => {
        const c = items[i] ?? 'heading'
        return (
          <div key={i} className={`flex items-center justify-between border-b border-dashed ${tone === 'dark' ? 'border-bone/15' : 'border-ash/15'} py-1`}>
            <GlyphFor component={c} tone={tone} />
            <div className={`w-2 h-2 ${tone === 'dark' ? 'bg-bone/30' : 'bg-ash/30'}`} />
          </div>
        )
      })}
    </div>
  )
}

function WireFilterBar({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const items = cardItems(tag)
  const groups = groupHasByPosition(tag, { filter: 'left', chip: 'left', tab: 'left', input: 'right', sort: 'right', meta: 'right' })
  const leftItems = groups.left.length > 0 ? groups.left : (items.length > 0 ? items.filter((c) => c !== 'sort' && c !== 'meta') : ['filter', 'filter', 'filter'])
  const rightItems = [...groups.right, ...groups.middle].filter((c) => c !== 'filter')

  return (
    <div className={`flex items-center gap-1.5 px-3 py-2 border-b border-ash/10 ${bgFor(tone)}`}>
      <PositionRow items={leftItems} tone={tone} />
      <div className="flex-1" />
      {rightItems.length > 0 ? <PositionRow items={rightItems} tone={tone} /> : <Line w="w-6" tone={tone} />}
    </div>
  )
}

function WireCart({ tag }: { tag?: TemplateTag }) {
  const tone = tag?.tone ?? 'light'
  const items = cardItems(tag)
  const rowItems = items.length > 0 ? items : ['image', 'heading', 'price']
  const rowCount = items.includes('item') || items.length === 0 ? 2 : Math.min(Math.max(items.length, 1), 4)

  return (
    <div className={`flex flex-col gap-1 px-3 py-2 ${bgFor(tone)}`}>
      {Array.from({ length: rowCount }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          {rowItems.map((c, idx) => (
            <div key={`${c}-${idx}`} className={c === 'price' || c === 'count' || c === 'stat' ? 'ml-auto' : ''}>
              <GlyphFor component={c} tone={tone} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

function WireGeneric({ label }: { label: string }) {
  return (
    <div className="h-12 flex items-center justify-center border border-dashed border-ash/15 rounded-sm mx-2 my-1">
      <span className="text-ash/25 text-[9px] uppercase tracking-wider">{label}</span>
    </div>
  )
}

const CATEGORY_WIREFRAMES: Record<string, (tag?: TemplateTag) => React.ReactNode> = {
  header: (tag) => <WireHeader tag={tag} />,
  contents: (tag) => <WireContent tag={tag} />,
  features: (tag) => <WireGrid tag={tag} />,
  testimonials: (tag) => <WireTestimonials tag={tag} />,
  pricings: (tag) => <WirePricing tag={tag} />,
  'call-to-action': (tag) => <WireCallToAction tag={tag} />,
  footer: (tag) => <WireFooter tag={tag} />,
  contacts: (tag) => <WireContact tag={tag} />,
  forms: (tag) => <WireForms tag={tag} />,
  teams: (tag) => <WireGrid tag={tag} cellHeight="h-12" />,
  gallery: (tag) => <WireGallery tag={tag} />,
  'product-grid': (tag) => <WireGallery tag={tag} />,
  blog: (tag) => <WireBlog tag={tag} />,
  experience: (tag) => <WireExperience tag={tag} />,
  faq: (tag) => <WireFAQ tag={tag} />,
  'filter-bar': (tag) => <WireFilterBar tag={tag} />,
  cart: (tag) => <WireCart tag={tag} />,
}

const VARIANT_KEY_RE = /^(.+)-\d+$/

function categoryKeyFromVariant(variantKey: string): string {
  const match = variantKey.match(VARIANT_KEY_RE)
  return match === null ? variantKey : match[1]
}

function SectionBlock({ variantKey }: { readonly variantKey: string }) {
  const categoryKey = categoryKeyFromVariant(variantKey)
  const renderer = CATEGORY_WIREFRAMES[categoryKey]
  const tag = getTemplateTag(variantKey)
  if (renderer !== undefined) return <>{renderer(tag)}</>
  return <WireGeneric label={getCategoryLabel(categoryKey)} />
}

interface SectionPreviewStackProps {
  readonly sections: readonly { sectionKey: string; variantKey: string }[]
}

export function SectionPreviewStack({ sections }: SectionPreviewStackProps) {
  if (sections.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 rounded-default border border-ash/10">
        <span className="text-ash/20 text-xs uppercase tracking-wider">No sections</span>
      </div>
    )
  }
  return (
    <div className="flex flex-col rounded-default border border-ash/20 bg-obsidian overflow-hidden">
      {sections.map((s, idx) => (
        <SectionBlock key={`${idx}:${s.variantKey}`} variantKey={s.variantKey} />
      ))}
    </div>
  )
}
