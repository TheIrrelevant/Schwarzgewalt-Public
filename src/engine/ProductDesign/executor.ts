/**
 * @file Executor — creates page, single root frame, and executes section templates sequentially inside it
 * @module engine/ProductDesign/executor
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @depends engine/ProductDesign/resolver
 */

import { makeCallUseFigma } from '../figma/use-figma-runner'
import type { CallFigmaTool } from './types'
import type { ProductDesignResolver } from './asset-resolver'
import type { ProductPage, SectionTemplate, ProductType } from '../../types/product-design'
import { TEMPLATE_REGISTRY } from './template-registry'
import { preProcessScript } from './token-resolver'

export interface ExecutorContext {
  readonly productName: string
  readonly productType: ProductType
  readonly isOnePage: boolean
  readonly pages: readonly ProductPage[]
  readonly templates: readonly SectionTemplate[]
  readonly resolver: ProductDesignResolver
  readonly callFigmaTool: CallFigmaTool
}

const DEVICE_WIDTH: Record<ProductType, { width: number; tokenPath: string }> = {
  web: { width: 1440, tokenPath: 'grid/device/desktop' },
  app: { width: 375, tokenPath: 'grid/device/mobile' },
  desktop: { width: 1440, tokenPath: 'grid/device/desktop' },
  'custom-component': { width: 1440, tokenPath: 'grid/device/desktop' },
}

export interface ExecutorStepResult {
  readonly variantKey: string
  readonly success: boolean
  readonly error?: string
  readonly figmaNodeId?: string
}

export interface ExecutorRootFrameResult {
  readonly productPageId: string
  readonly productPageName: string
  readonly rootFrameId: string
  readonly rootFrameName: string
  readonly stepResults: readonly ExecutorStepResult[]
}

export interface ExecutorResult {
  readonly figmaPageId: string
  readonly figmaPageName: string
  readonly rootFrames: readonly ExecutorRootFrameResult[]
}

export type ExecutorProgress = {
  readonly phase: 'page' | 'frame' | 'execute'
  readonly pageIndex?: number
  readonly pageTotal?: number
  readonly current?: number
  readonly total?: number
  readonly label?: string
}

const FRAME_GAP = 100

export async function executeProductDesign(
  ctx: ExecutorContext,
  onProgress?: (progress: ExecutorProgress) => void,
): Promise<ExecutorResult> {
  const callUseFigma = makeCallUseFigma(ctx.callFigmaTool)
  const device = DEVICE_WIDTH[ctx.productType]
  const pageTotal = ctx.pages.length

  // --- Step 1: Create the single Figma page that will host every root frame ---
  onProgress?.({ phase: 'page' })

  const pageResult = await callUseFigma(`
    const pages = figma.root.children;
    const pageNumber = pages.length + 1;
    const pageName = String(pageNumber).padStart(2, '0') + ' \\u2014 ' + ${JSON.stringify(ctx.productName)};
    const page = figma.createPage();
    page.name = pageName;
    return { pageId: page.id, pageName: pageName };
  `, 'Create product design page')

  const { pageId: figmaPageId, pageName: figmaPageName } = pageResult as { pageId: string; pageName: string }

  // --- Step 2: For each ProductPage, create a root frame and execute its sections ---
  const rootFrames: ExecutorRootFrameResult[] = []

  for (let pageIdx = 0; pageIdx < pageTotal; pageIdx++) {
    const productPage = ctx.pages[pageIdx]
    const numLabel = String(pageIdx + 1).padStart(2, '0')
    const rootFrameName = ctx.isOnePage
      ? `${numLabel} — ${ctx.productName}`
      : `${numLabel} — ${ctx.productName} — ${productPage.name}`
    const xOffset = pageIdx * (device.width + FRAME_GAP)

    onProgress?.({ phase: 'frame', pageIndex: pageIdx + 1, pageTotal, label: productPage.name })

    const frameResult = await callUseFigma(`
      const page = figma.getNodeById(${JSON.stringify(figmaPageId)});
      if (!page || page.type !== 'PAGE') throw new Error('Page not found');
      await figma.setCurrentPageAsync(page);

      const allVars = await helpers.variables.all();
      const widthVar = allVars.find(v => v.name === ${JSON.stringify(device.tokenPath)});

      const root = figma.createFrame();
      root.name = ${JSON.stringify(rootFrameName)};
      root.resize(${device.width}, 100);
      root.x = ${xOffset};
      root.y = 0;

      root.layoutMode = 'VERTICAL';
      root.primaryAxisSizingMode = 'AUTO';
      root.counterAxisSizingMode = 'FIXED';
      root.primaryAxisAlignItems = 'MIN';
      root.counterAxisAlignItems = 'CENTER';
      root.layoutSizingVertical = 'HUG';
      root.clipsContent = false;
      root.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      page.appendChild(root);

      if (widthVar) {
        const variable = await figma.variables.getVariableByIdAsync(widthVar.id);
        if (variable) root.setBoundVariable('width', variable);
      }

      const bgVar = allVars.find(v => v.name === 'color/utility/background');
      if (bgVar) {
        const variable = await figma.variables.getVariableByIdAsync(bgVar.id);
        if (variable) {
          const fill = figma.variables.setBoundVariableForPaint(root.fills[0], 'color', variable);
          root.fills = [fill];
        }
      }

      return { rootFrameId: root.id };
    `, `Create root frame ${pageIdx + 1}/${pageTotal}`)

    const { rootFrameId } = frameResult as { rootFrameId: string }

    const stepResults: ExecutorStepResult[] = []
    for (let i = 0; i < productPage.sections.length; i++) {
      const section = productPage.sections[i]
      onProgress?.({
        phase: 'execute',
        pageIndex: pageIdx + 1,
        pageTotal,
        current: i + 1,
        total: productPage.sections.length,
        label: section.variantKey,
      })

      try {
        const templateScript = buildTemplateScript(rootFrameId, section.variantKey, ctx.resolver)

        if (templateScript === null) {
          stepResults.push({
            variantKey: section.variantKey,
            success: false,
            error: 'No template script for ' + section.variantKey,
          })
          continue
        }

        const templateResult = await callUseFigma(templateScript, `Execute ${section.variantKey} (page ${pageIdx + 1})`)
        const figmaNodeId = extractFigmaNodeId(templateResult)
        stepResults.push({ variantKey: section.variantKey, success: true, figmaNodeId })
      } catch (err) {
        stepResults.push({
          variantKey: section.variantKey,
          success: false,
          error: err instanceof Error ? err.message : String(err),
        })
      }
    }

    rootFrames.push({
      productPageId: productPage.id,
      productPageName: productPage.name,
      rootFrameId,
      rootFrameName,
      stepResults,
    })
  }

  return { figmaPageId, figmaPageName, rootFrames }
}

function extractFigmaNodeId(result: unknown): string | undefined {
  if (typeof result === 'string') {
    try {
      const parsed = JSON.parse(result) as { id?: unknown }
      if (typeof parsed.id === 'string') return parsed.id
    } catch {
      return undefined
    }
    return undefined
  }
  if (result && typeof result === 'object' && 'id' in result) {
    const id = (result as { id?: unknown }).id
    if (typeof id === 'string') return id
  }
  return undefined
}

function buildTemplateScript(rootFrameId: string, variantKey: string, resolver: ProductDesignResolver): string | null {
  const buildFn = TEMPLATE_REGISTRY[variantKey]
  if (!buildFn) return null
  const rawScript = buildFn(rootFrameId)
  return preProcessScript(rawScript, resolver)
}
