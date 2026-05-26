/**
 * @file Neumorphism treatment builder -- token injection + page backgrounds + component application
 * @module engine/Style/Treatment/Neumorphism/neumorphism-builder
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @depends engine/Style/Treatment/Neumorphism/neumorphism-component-builder
 * @description
 *   Full neumorphism pipeline: generates tokens, injects into Figma, sets page
 *   backgrounds, then applies 6-layer effect stack to all component variants
 *   based on surfaceRole recipes.
 * @last-updated 2026-04-17T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change added component application via neumorphism-component-builder
 */

import type { CallFigmaTool } from '../types'
import type { TreatmentResult } from '../types'
import type { TreatmentOptions } from '../apply-treatment'
import type { CallUseFigma } from '../../../figma/use-figma-runner'
import { makeCallUseFigma } from '../../../figma/use-figma-runner'
import { buildNeumorphismTokens } from './neumorphism-token-builder'
import { injectNeumorphismTokens } from './inject-neumorphism-tokens'
import { applyNeumorphismToComponents } from './neumorphism-component-builder'
import { applyNeumorphismToSchematics } from './neumorphism-schematic-builder'

// ── Page Background Setup ────────────────────────────────────────

function generatePageBackgroundScript(surfaceColor: string): string {
  return `
    const hex = ${JSON.stringify(surfaceColor)};
    const clean = hex.replace('#', '');
    const rgb = {
      r: parseInt(clean.substring(0, 2), 16) / 255,
      g: parseInt(clean.substring(2, 4), 16) / 255,
      b: parseInt(clean.substring(4, 6), 16) / 255,
    };
    const solidPaint = { type: 'SOLID', color: rgb };

    let count = 0;
    for (const page of figma.root.children) {
      page.backgrounds = [solidPaint];
      count++;
    }

    return json.safe({ pagesUpdated: count });
  `
}

async function setAllPageBackgrounds(
  callUseFigma: CallUseFigma,
  surfaceColor: string,
  report: (msg: string) => void,
): Promise<void> {
  const code = generatePageBackgroundScript(surfaceColor)
  const result = await callUseFigma(code, 'Set all page backgrounds') as {
    pagesUpdated: number
  }
  report(`Set ${result.pagesUpdated} page backgrounds to ${surfaceColor}.`)
}

// ── Constants ────────────────────────────────────────────────────

const COLLECTION_NAME = 'Schwarzgewalt Tokens'
const DEFAULT_SURFACE = '#E2E7E9'

// ── Entry Point ──────────────────────────────────────────────────

export async function applyNeumorphism(
  callFigmaTool: CallFigmaTool,
  onProgress?: (message: string) => void,
  options?: TreatmentOptions,
): Promise<TreatmentResult> {
  const report = (msg: string) => onProgress?.(msg)
  const surfaceColor = options?.surfaceColor ?? DEFAULT_SURFACE
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  report('Generating neumorphism tokens (all intensities)...')
  const tokens = buildNeumorphismTokens(surfaceColor)
  report(`Generated ${tokens._metadata.tokenCount} neumorphism tokens.`)

  report('Injecting neumorphism tokens into Figma...')
  const injectResult = await injectNeumorphismTokens(tokens, COLLECTION_NAME, callUseFigma)

  if (injectResult.failures.length > 0) {
    return {
      applied: 0,
      skipped: 0,
      failures: injectResult.failures.map((f) => `Token injection: ${f}`),
      details: [`Injection failed. ${injectResult.injected} tokens attempted.`],
    }
  }

  report(`Injected ${injectResult.injected} tokens.`)

  report('Setting page backgrounds to surface color...')
  await setAllPageBackgrounds(callUseFigma, surfaceColor, report)

  report('Applying neumorphism to schematics...')
  const schematicResult = await applyNeumorphismToSchematics(callUseFigma, surfaceColor, onProgress)

  report('Applying neumorphism to components...')
  const componentResult = await applyNeumorphismToComponents(callUseFigma, surfaceColor, onProgress, options?.allowedKeys)

  return {
    applied: componentResult.applied,
    skipped: componentResult.skipped,
    failures: componentResult.failures,
    details: [
      `Injected ${injectResult.injected} neumorphism tokens.`,
      'Page backgrounds set to surface color.',
      ...componentResult.details,
      `Schematics: ${schematicResult.schematicFrames} frames, ${schematicResult.colorCircles} circles, ${schematicResult.borderBoxes} boxes, ${schematicResult.previewBoxes} previews.`,
    ],
  }
}
