/**
 * @file run-section-smoke.ts
 * @description Generic smoke runner -- connects to Kraftwerk relay, runs discovery, executes any subset of registered templates against connected Figma file
 * @author Amelia
 * @created 2026-05-08
 * @usage npx tsx --tsconfig tsconfig.scripts.json scripts/run-section-smoke.ts <channel-id> [variantKey1,variantKey2,...]
 */
import { WebSocket, type RawData } from 'ws'
import { randomUUID } from 'node:crypto'
import { runDiscovery } from '../src/engine/ProductDesign/discovery'
import { createProductDesignResolver } from '../src/engine/ProductDesign/asset-resolver'
import { preProcessProductDesignScript } from '../src/engine/ProductDesign/script-preprocessor'
import { makeCallUseFigma } from '../src/engine/figma/use-figma-runner'
import type { CallFigmaTool } from '../src/engine/ProductDesign/types'
import type { FigmaApiResponse } from '../src/engine/figma/use-figma-runner'

import { buildBlog01 } from '../Library/Product Design/Web Site/Blog/blog-01'
import { buildBlog02 } from '../Library/Product Design/Web Site/Blog/blog-02'
import { buildBlog03 } from '../Library/Product Design/Web Site/Blog/blog-03'
import { buildBlog04 } from '../Library/Product Design/Web Site/Blog/blog-04'
import { buildBlog05 } from '../Library/Product Design/Web Site/Blog/blog-05'
import { buildBlog06 } from '../Library/Product Design/Web Site/Blog/blog-06'
import { buildBlog07 } from '../Library/Product Design/Web Site/Blog/blog-07'
import { buildGallery01 } from '../Library/Product Design/Web Site/Gallery/gallery-01'
import { buildGallery02 } from '../Library/Product Design/Web Site/Gallery/gallery-02'
import { buildGallery03 } from '../Library/Product Design/Web Site/Gallery/gallery-03'
import { buildGallery04 } from '../Library/Product Design/Web Site/Gallery/gallery-04'
import { buildGallery05 } from '../Library/Product Design/Web Site/Gallery/gallery-05'
import { buildGallery06 } from '../Library/Product Design/Web Site/Gallery/gallery-06'
import { buildExperience01 } from '../Library/Product Design/Web Site/Experience/experience-01'
import { buildExperience02 } from '../Library/Product Design/Web Site/Experience/experience-02'
import { buildExperience03 } from '../Library/Product Design/Web Site/Experience/experience-03'
import { buildFaq01 } from '../Library/Product Design/Web Site/FAQ/faq-01'
import { buildFaq02 } from '../Library/Product Design/Web Site/FAQ/faq-02'
import { buildFaq03 } from '../Library/Product Design/Web Site/FAQ/faq-03'
import { buildProductGrid01 } from '../Library/Product Design/Web Site/Product Grid/product-grid-01'
import { buildProductGrid02 } from '../Library/Product Design/Web Site/Product Grid/product-grid-02'
import { buildProductGrid03 } from '../Library/Product Design/Web Site/Product Grid/product-grid-03'
import { buildProductGrid04 } from '../Library/Product Design/Web Site/Product Grid/product-grid-04'
import { buildProductGrid05 } from '../Library/Product Design/Web Site/Product Grid/product-grid-05'
import { buildProductGrid06 } from '../Library/Product Design/Web Site/Product Grid/product-grid-06'
import { buildProductGrid07 } from '../Library/Product Design/Web Site/Product Grid/product-grid-07'
import { buildProductGrid08 } from '../Library/Product Design/Web Site/Product Grid/product-grid-08'
import { buildProductGrid09 } from '../Library/Product Design/Web Site/Product Grid/product-grid-09'
import { buildProductGrid10 } from '../Library/Product Design/Web Site/Product Grid/product-grid-10'
import { buildCart01 } from '../Library/Product Design/Web Site/Cart/cart-01'
import { buildCart02 } from '../Library/Product Design/Web Site/Cart/cart-02'
import { buildCart03 } from '../Library/Product Design/Web Site/Cart/cart-03'
import { buildFilterBar01 } from '../Library/Product Design/Web Site/Filter Bar/filter-bar-01'
import { buildFilterBar02 } from '../Library/Product Design/Web Site/Filter Bar/filter-bar-02'

const PORT = 3055
const CHANNEL = process.argv[2] || 'bu7v6kdh'
const VARIANT_FILTER = process.argv[3] // optional: comma-separated list

const REGISTRY: Record<string, (rootFrameId: string) => string> = {
  'blog-01': buildBlog01,
  'blog-02': buildBlog02,
  'blog-03': buildBlog03,
  'blog-04': buildBlog04,
  'blog-05': buildBlog05,
  'blog-06': buildBlog06,
  'blog-07': buildBlog07,
  'gallery-01': buildGallery01,
  'gallery-02': buildGallery02,
  'gallery-03': buildGallery03,
  'gallery-04': buildGallery04,
  'gallery-05': buildGallery05,
  'gallery-06': buildGallery06,
  'experience-01': buildExperience01,
  'experience-02': buildExperience02,
  'experience-03': buildExperience03,
  'faq-01': buildFaq01,
  'faq-02': buildFaq02,
  'faq-03': buildFaq03,
  'product-grid-01': buildProductGrid01,
  'product-grid-02': buildProductGrid02,
  'product-grid-03': buildProductGrid03,
  'product-grid-04': buildProductGrid04,
  'product-grid-05': buildProductGrid05,
  'product-grid-06': buildProductGrid06,
  'product-grid-07': buildProductGrid07,
  'product-grid-08': buildProductGrid08,
  'product-grid-09': buildProductGrid09,
  'product-grid-10': buildProductGrid10,
  'cart-01': buildCart01,
  'cart-02': buildCart02,
  'cart-03': buildCart03,
  'filter-bar-01': buildFilterBar01,
  'filter-bar-02': buildFilterBar02,
}

async function openWs(): Promise<WebSocket> {
  const ws = new WebSocket(`ws://localhost:${PORT}`)
  await new Promise<void>((resolve, reject) => {
    ws.once('open', () => resolve())
    ws.once('error', reject)
  })
  return ws
}

async function joinChannel(ws: WebSocket, channel: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      ws.off('message', onMsg)
      reject(new Error(`join timeout: ${channel}`))
    }, 4000)
    const onMsg = (raw: RawData) => {
      try {
        const p = JSON.parse(raw.toString())
        if (
          p.type === 'system' &&
          p.channel === channel &&
          typeof p.message === 'string' &&
          p.message.includes(`Joined channel: ${channel}`)
        ) {
          clearTimeout(timeout)
          ws.off('message', onMsg)
          resolve()
        }
      } catch {
        /* ignore parse errors */
      }
    }
    ws.on('message', onMsg)
    ws.send(JSON.stringify({ type: 'join', channel }))
  })
}

function makeCallFigmaTool(ws: WebSocket, channel: string): CallFigmaTool {
  return async (command, params = {}): Promise<FigmaApiResponse> => {
    const id = randomUUID()
    const timeoutMs = (params as Record<string, unknown>).timeoutMs as number | undefined
    return new Promise<FigmaApiResponse>((resolve, reject) => {
      const timeout = setTimeout(() => {
        ws.off('message', onMsg)
        reject(new Error(`Timeout: ${command}`))
      }, timeoutMs ?? 120000)
      const onMsg = (raw: RawData) => {
        try {
          const p = JSON.parse(raw.toString())
          if (p.type !== 'broadcast' || p.channel !== channel) return
          if (!p.message || typeof p.message === 'string') return
          if (p.message.id !== id) return
          if (!('result' in p.message) && !p.message.error) return
          clearTimeout(timeout)
          ws.off('message', onMsg)
          if (p.message.error) {
            resolve({ error: String(p.message.error) })
          } else {
            resolve({ result: p.message.result, ok: true })
          }
        } catch (err) {
          clearTimeout(timeout)
          ws.off('message', onMsg)
          reject(err instanceof Error ? err : new Error(String(err)))
        }
      }
      ws.on('message', onMsg)
      ws.send(
        JSON.stringify({
          id,
          type: 'message',
          channel,
          message: { id, command, params: { ...params, commandId: id } },
        }),
      )
    })
  }
}

async function main(): Promise<void> {
  console.log(`[smoke] connecting to ws://localhost:${PORT}`)
  const ws = await openWs()
  await joinChannel(ws, CHANNEL)
  console.log(`[smoke] joined channel ${CHANNEL}`)

  const callFigmaTool = makeCallFigmaTool(ws, CHANNEL)
  const callUseFigma = makeCallUseFigma(callFigmaTool)

  console.log('[smoke] running discovery...')
  const discovery = await runDiscovery(callFigmaTool)
  console.log(
    `[smoke] discovery: tokens=${discovery.tokens.length} textStyles=${discovery.textStyles.length} icons=${discovery.icons.length} components=${discovery.components.length}`,
  )

  const resolver = createProductDesignResolver(discovery)

  // --- Create a fresh page for the smoke test ---
  const productName = 'Section Smoke Test'
  const pageScript = `
    const pages = figma.root.children;
    const pageNumber = pages.length + 1;
    const pageName = String(pageNumber).padStart(2, '0') + ' \\u2014 ' + ${JSON.stringify(productName)};
    const page = figma.createPage();
    page.name = pageName;
    return { pageId: page.id, pageName: pageName };
  `
  const pageResult = (await callUseFigma(pageScript, 'Create smoke-test page')) as {
    pageId: string
    pageName: string
  }
  console.log(`[smoke] page: ${pageResult.pageName}`)

  // --- Create a single root frame for all 7 blog sections ---
  const rootFrameName = '01 -- Section Smoke Test'
  const frameScript = `
    const page = figma.getNodeById(${JSON.stringify(pageResult.pageId)});
    if (!page || page.type !== 'PAGE') throw new Error('Page not found');
    await figma.setCurrentPageAsync(page);

    const allVars = await helpers.variables.all();
    const widthVar = allVars.find(v => v.name === 'grid/device/desktop');

    const root = figma.createFrame();
    root.name = ${JSON.stringify(rootFrameName)};
    root.resize(1440, 100);
    root.x = 0;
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
  `
  const frameResult = (await callUseFigma(frameScript, 'Create root frame')) as {
    rootFrameId: string
  }
  console.log(`[smoke] root frame: ${rootFrameName} (${frameResult.rootFrameId})`)

  // --- Execute each blog template ---
  type Step = { variantKey: string; success: boolean; error?: string }
  const stepResults: Step[] = []
  const variantKeys = VARIANT_FILTER
    ? VARIANT_FILTER.split(',').map((k) => k.trim()).filter(Boolean)
    : Object.keys(REGISTRY)
  for (let i = 0; i < variantKeys.length; i++) {
    const variantKey = variantKeys[i]
    const buildFn = REGISTRY[variantKey]
    console.log(`[smoke] [${i + 1}/${variantKeys.length}] executing ${variantKey}`)
    try {
      const rawScript = buildFn(frameResult.rootFrameId)
      const finalScript = preProcessProductDesignScript(rawScript, resolver)
      await callUseFigma(finalScript, `Execute ${variantKey}`)
      stepResults.push({ variantKey, success: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      stepResults.push({ variantKey, success: false, error: msg })
    }
  }

  console.log('\n[smoke] === RESULTS ===')
  console.log(`Page: ${pageResult.pageName}`)
  console.log(`Root frame: ${rootFrameName}`)
  for (const step of stepResults) {
    const mark = step.success ? 'OK' : 'FAIL'
    const tail = step.error ? ` -- ${step.error}` : ''
    console.log(`  ${mark} ${step.variantKey}${tail}`)
  }

  ws.close()
  process.exit(stepResults.every((s) => s.success) ? 0 : 1)
}

main().catch((err) => {
  console.error('[smoke] fatal:', err)
  process.exit(1)
})
