/**
 * @file Compose a sandboxed HTML document for the preview iframe srcDoc attribute
 * @module engine/custom-component/compose-srcdoc
 * @category engine
 * @last-updated 2026-05-16T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 3 Step 3.3.b — optional walker script injection so the iframe can respond to
 *              `walker:capture` postMessage requests from the Builder phase. Pass `injectWalker:
 *              true` to embed the walker source as a trailing `<script>` inside the body.
 */

import { WALKER_IFRAME_SOURCE } from '../phase3-content/walker-iframe-source'

function escapeStyleClose(css: string): string {
  return css.replace(/<\/style/gi, '<\\/style')
}

function escapeScriptClose(js: string): string {
  return js.replace(/<\/script/gi, '<\\/script')
}

export interface ComposeSrcDocOptions {
  /** When true, append the iframe walker source so the iframe handles walker:capture messages. */
  readonly injectWalker?: boolean
}

/*
 * Wrapper rationale: pasted root elements often default to block-width (100% of body),
 * which inflates the positioning context for absolute children (e.g. .knob at left:50%
 * computes against iframe width instead of the visual component's intrinsic width).
 * `display: inline-block` shrinks the wrapper to its content's natural size, restoring
 * the layout the author saw on their demo page.
 */
const PREVIEW_RESET = `
  body {
    margin: 0;
    background: #e7e7e7;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: system-ui, -apple-system, sans-serif;
  }
`

export function composeSrcDoc(html: string, css: string, options: ComposeSrcDocOptions = {}): string {
  const walkerScript = options.injectWalker
    ? `\n<script>${escapeScriptClose(WALKER_IFRAME_SOURCE)}</script>`
    : ''
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>${PREVIEW_RESET}</style>
<style>
${escapeStyleClose(css)}
</style>
</head>
<body>
${html}${walkerScript}
</body>
</html>`
}
