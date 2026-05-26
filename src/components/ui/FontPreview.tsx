/**
 * @file Font family preview with sample text rendering
 * @module components/ui/FontPreview
 * @category component
 */

import { useEffect } from 'react'
import { LOCAL_FONTS } from '../../data/font-presets'

interface FontPreviewProps {
  fontFamily: string
  fontSize: number
  fontWeight: number | string
  sampleText?: string
  label?: string
}

const injectedFonts = new Set<string>()

/* ── Brand font @font-face definitions ─────────────── */

const BRAND_FONT_FACES: Record<string, { src: string; variants: { weight: number; file: string; style?: string }[] }> = {
  'Avenir': {
    src: '/fonts/avenir',
    variants: [
      { weight: 300, file: 'Avenir-Light.ttf' },
      { weight: 350, file: 'Avenir-Book.ttf' },
      { weight: 400, file: 'Avenir-Regular.ttf' },
      { weight: 850, file: 'Avenir-Heavy.ttf' },
      { weight: 900, file: 'Avenir-Black.ttf' },
    ],
  },
  'Warbler Deck': {
    src: '/fonts/warbler',
    variants: [
      { weight: 400, file: 'WarblerDeck-Regular.otf' },
      { weight: 700, file: 'WarblerDeck-Bold.otf' },
      { weight: 400, file: 'WarblerDeck-Italic.otf', style: 'italic' },
      { weight: 700, file: 'WarblerDeck-BoldItalic.otf', style: 'italic' },
    ],
  },
}

function injectLocalFont(family: string) {
  if (injectedFonts.has(family)) return
  const config = BRAND_FONT_FACES[family]
  if (!config) return
  injectedFonts.add(family)

  for (const v of config.variants) {
    const format = v.file.endsWith('.otf') ? 'opentype' : 'truetype'
    const style = document.createElement('style')
    style.textContent = `
      @font-face {
        font-family: '${family}';
        src: url('${config.src}/${v.file}') format('${format}');
        font-weight: ${v.weight};
        font-style: ${v.style || 'normal'};
        font-display: swap;
      }
    `
    document.head.appendChild(style)
  }
}

function injectGoogleFont(family: string) {
  if (injectedFonts.has(family)) return
  injectedFonts.add(family)

  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@100..900&display=swap`
  document.head.appendChild(link)
}

function injectFont(family: string) {
  if (LOCAL_FONTS.has(family)) {
    injectLocalFont(family)
  } else {
    injectGoogleFont(family)
  }
}

export function FontPreview({ fontFamily, fontSize, fontWeight, sampleText, label }: FontPreviewProps) {
  useEffect(() => {
    injectFont(fontFamily)
  }, [fontFamily])

  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-xs text-ash/60">{label}</span>}
      <p
        className="text-bone leading-tight"
        style={{ fontFamily, fontSize, fontWeight }}
      >
        {sampleText ?? 'The quick brown fox jumps over the lazy dog'}
      </p>
    </div>
  )
}
