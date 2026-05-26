/**
 * @file Unit tests for composeSrcDoc
 * @module engine/custom-component/compose-srcdoc.test
 * @category test
 * @last-updated 2026-05-11T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change P3.2 — drop stage wrapper; tests now cover minimal flex-centered body
 */

import { describe, it, expect } from 'vitest'
import { composeSrcDoc } from './compose-srcdoc'

describe('composeSrcDoc', () => {
  it('produces a full HTML document', () => {
    const out = composeSrcDoc('<div>x</div>', '.x{color:red;}')
    expect(out).toMatch(/<!DOCTYPE html>/)
    expect(out).toMatch(/<html>/)
    expect(out).toMatch(/<\/html>/)
  })

  it('injects HTML into the body', () => {
    const out = composeSrcDoc('<section>hello</section>', '')
    expect(out).toMatch(/<section>hello<\/section>/)
  })

  it('injects user CSS in a style block', () => {
    const out = composeSrcDoc('<div></div>', '.foo{background:#abc;}')
    expect(out).toContain('.foo{background:#abc;}')
  })

  it('escapes </style> within pasted CSS to prevent style-tag breakout', () => {
    const malicious = '.x{color:red;}</style><script>alert(1)</script>'
    const out = composeSrcDoc('<div></div>', malicious)
    expect(out).not.toMatch(/<\/style><script>/)
    expect(out).toContain('<\\/style')
  })

  it('centers the pasted content with flex on body', () => {
    const out = composeSrcDoc('<div></div>', '')
    expect(out).toMatch(/display:\s*flex/)
    expect(out).toMatch(/justify-content:\s*center/)
    expect(out).toMatch(/align-items:\s*center/)
  })

  it('makes body fill the iframe viewport', () => {
    const out = composeSrcDoc('<div></div>', '')
    expect(out).toMatch(/min-height:\s*100vh/)
  })

  it('does not inject the walker script by default', () => {
    const out = composeSrcDoc('<div></div>', '')
    expect(out).not.toContain('walker:capture')
    expect(out).not.toContain('__sg_walker_override')
  })

  it('injects the walker script when injectWalker is true', () => {
    const out = composeSrcDoc('<div></div>', '', { injectWalker: true })
    expect(out).toContain('walker:capture')
    expect(out).toContain('__sg_walker_override')
    // Sanity: script lives inside the body, after the user HTML.
    const bodyOpenIdx = out.indexOf('<body>')
    const scriptIdx = out.indexOf('<script>')
    expect(scriptIdx).toBeGreaterThan(bodyOpenIdx)
  })

  it('escapes </script> within the walker source to prevent breakout', () => {
    const out = composeSrcDoc('<div></div>', '', { injectWalker: true })
    // Only legitimate script open/close tags must remain — the embedded JS body shouldn't contain
    // a raw </script> token. We can verify the escape helper ran by sanity-checking the helper.
    const matches = out.match(/<\/script/g)
    expect(matches?.length ?? 0).toBe(1) // exactly the one we wrote
  })
})
