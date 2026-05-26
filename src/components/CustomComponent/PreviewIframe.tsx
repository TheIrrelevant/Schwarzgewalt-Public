/**
 * @file Iframe wrapper for live HTML+CSS preview — full-document isolation via srcDoc
 * @module components/custom-component/preview-iframe
 * @category component
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.3.c — accept `injectWalker` prop and `iframeRef` forward so the
 *              Builder phase can run captureWalkerSnapshot(). Sandbox upgraded to `allow-scripts`
 *              when the walker is injected so the script can execute; otherwise stays fully
 *              locked down (`sandbox=""`).
 */

import { forwardRef, useMemo } from 'react'
import { composeSrcDoc } from '../../engine/CustomComponent/phase2-builder/compose-srcdoc'

interface PreviewIframeProps {
  html: string
  css: string
  /** When provided, this CSS string is rendered instead of `css`. Used for DS-adapted preview. */
  cssOverride?: string
  /** Inject the walker source + relax sandbox to `allow-scripts`. Only set on Builder previews. */
  injectWalker?: boolean
}

function fastHash(input: string): number {
  let h = 0
  for (let i = 0; i < input.length; i++) h = ((h << 5) - h + input.charCodeAt(i)) | 0
  return h
}

export const PreviewIframe = forwardRef<HTMLIFrameElement, PreviewIframeProps>(
  function PreviewIframe({ html, css, cssOverride, injectWalker = false }, ref) {
    const activeCss = cssOverride ?? css
    const srcDoc = useMemo(
      () => composeSrcDoc(html, activeCss, { injectWalker }),
      [html, activeCss, injectWalker],
    )
    const reloadKey = useMemo(() => fastHash(srcDoc), [srcDoc])
    const sandbox = injectWalker ? 'allow-scripts' : ''

    return (
      <iframe
        ref={ref}
        key={reloadKey}
        title="Custom component preview"
        srcDoc={srcDoc}
        sandbox={sandbox}
        className="w-full h-full bg-white rounded-default border-0"
      />
    )
  },
)
