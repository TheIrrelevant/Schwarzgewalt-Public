/**
 * @file Custom Vite plugin for writing generated files to disk
 * @module config/vite-plugin-file-writer
 * @category config
 */

/**
 * Vite Plugin — File Writer
 *
 * Dev server middleware that provides POST /api/write-files
 * for Schwarzgewalt script step execution (Steps 1-2).
 *
 * Accepts: { files: { path: string, content: string }[] }
 * Writes files relative to project root.
 */

import type { Plugin } from 'vite'
import { writeFile, mkdir, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

export function fileWriterPlugin(): Plugin {
  let projectRoot = ''
  const sessionKeys: Record<string, string> = {}

  return {
    name: 'schwarzgewalt-file-writer',
    configResolved(config) {
      projectRoot = config.root
    },
    configureServer(server) {
      // GET /api/read-file?path=relative/path — lazy file reader for generated outputs
      server.middlewares.use('/api/read-file', async (req, res) => {
        if ((req as { method?: string }).method !== 'GET') {
          res.writeHead(405, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          const url = new URL(req.url ?? '', 'http://localhost')
          const filePath = url.searchParams.get('path')

          if (!filePath) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'path query param required' }))
            return
          }

          const fullPath = resolve(projectRoot, filePath)

          if (!fullPath.startsWith(projectRoot)) {
            res.writeHead(403, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: `Path escapes project root: ${filePath}` }))
            return
          }

          const content = await readFile(fullPath, 'utf-8')
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ ok: true, content }))
        } catch (err: unknown) {
          const isNotFound = err instanceof Error && 'code' in err && (err as NodeJS.ErrnoException).code === 'ENOENT'
          const status = isNotFound ? 404 : 500
          res.writeHead(status, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: status === 404 ? 'File not found' : String(err) }))
        }
      })

      // POST /api/write-files — file writer for script steps
      server.middlewares.use('/api/write-files', async (req, res) => {
        if ((req as { method?: string }).method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          const body = await readBody(req)
          const { files } = JSON.parse(body)

          if (!Array.isArray(files)) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'files must be an array' }))
            return
          }

          const written: string[] = []

          for (const file of files) {
            if (!file.path || typeof file.content !== 'string') continue

            const fullPath = resolve(projectRoot, file.path)

            // Safety: only allow writing inside project root
            if (!fullPath.startsWith(projectRoot)) {
              res.writeHead(403, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: `Path escapes project root: ${file.path}` }))
              return
            }

            await mkdir(dirname(fullPath), { recursive: true })
            await writeFile(fullPath, file.content, 'utf-8')
            written.push(file.path)
          }

          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ ok: true, written }))
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: String(err) }))
        }
      })

      // POST /api/product-design/generate — image generation via external API
      server.middlewares.use('/api/product-design/generate', async (req, res) => {
        if ((req as { method?: string }).method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          const body = await readBody(req)
          const { prompt, model } = JSON.parse(body) as {
            prompt: string
            model: 'gpt-image-gen-2' | 'gemini'
          }

          if (!prompt?.trim()) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Prompt is required' }))
            return
          }

          if (model === 'gpt-image-gen-2') {
            const apiKey = sessionKeys.openai ?? process.env.OPENAI_API_KEY
            if (!apiKey) {
              res.writeHead(400, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'API_KEY_REQUIRED', provider: 'openai' }))
              return
            }

            const apiRes = await fetch('https://api.openai.com/v1/images/generations', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
              },
              body: JSON.stringify({
                model: 'gpt-image-1',
                prompt,
                n: 1,
                size: '1536x1024',
                quality: 'high',
              }),
            })

            if (!apiRes.ok) {
              const errBody = await apiRes.text()
              res.writeHead(apiRes.status, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: `OpenAI API error: ${errBody}` }))
              return
            }

            const data = await apiRes.json() as { data?: Array<{ b64_json?: string }> }
            const b64 = data.data?.[0]?.b64_json

            if (!b64) {
              res.writeHead(500, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'No image data in response' }))
              return
            }

            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ dataUrl: `data:image/png;base64,${b64}` }))
          } else if (model === 'gemini') {
            const apiKey = sessionKeys.gemini ?? process.env.GEMINI_API_KEY
            if (!apiKey) {
              res.writeHead(400, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'API_KEY_REQUIRED', provider: 'gemini' }))
              return
            }

            const apiRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${apiKey}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: prompt }] }],
                  generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
                }),
              },
            )

            if (!apiRes.ok) {
              const errBody = await apiRes.text()
              res.writeHead(apiRes.status, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: `Gemini API error: ${errBody}` }))
              return
            }

            const data = await apiRes.json() as {
              candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> } }>
            }
            const imagePart = data.candidates?.[0]?.content?.parts?.find(
              (p) => p.inlineData?.data,
            )

            if (!imagePart?.inlineData?.data) {
              res.writeHead(500, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'No image data in Gemini response' }))
              return
            }

            const mime = imagePart.inlineData.mimeType ?? 'image/png'
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ dataUrl: `data:${mime};base64,${imagePart.inlineData.data}` }))
          } else {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: `Unsupported model: ${model}` }))
          }
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: String(err) }))
        }
      })

      // POST /api/product-design/save — save generated image to docs/
      server.middlewares.use('/api/product-design/save', async (req, res) => {
        if ((req as { method?: string }).method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          const body = await readBody(req)
          const { dataUrl, imageId } = JSON.parse(body) as { dataUrl: string; imageId: string }

          if (!dataUrl?.startsWith('data:image/')) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Invalid data URL' }))
            return
          }

          const match = dataUrl.match(/^data:image\/(\w+);base64,(.+)$/)
          if (!match) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Could not parse data URL' }))
            return
          }

          const ext = match[1] === 'jpeg' ? 'jpg' : match[1]
          const b64 = match[2]
          const fileName = `pd-${imageId.slice(0, 8)}.${ext}`
          const filePath = `docs/product-design/${fileName}`
          const fullPath = resolve(projectRoot, filePath)

          if (!fullPath.startsWith(projectRoot)) {
            res.writeHead(403, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Path escapes project root' }))
            return
          }

          await mkdir(dirname(fullPath), { recursive: true })
          const binaryStr = atob(b64)
          const bytes = new Uint8Array(binaryStr.length)
          for (let i = 0; i < binaryStr.length; i++) {
            bytes[i] = binaryStr.charCodeAt(i)
          }
          await writeFile(fullPath, bytes)

          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ savedPath: fullPath }))
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: String(err) }))
        }
      })

      // POST /api/product-design/set-key — store API key in session memory
      server.middlewares.use('/api/product-design/set-key', async (req, res) => {
        if ((req as { method?: string }).method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          const body = await readBody(req)
          const { provider, key } = JSON.parse(body) as { provider: string; key: string }

          if (!provider || !key) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'provider and key required' }))
            return
          }

          sessionKeys[provider] = key
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ ok: true }))
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: String(err) }))
        }
      })

      // POST /api/upload-brief — upload binary files for project brief
      server.middlewares.use('/api/upload-brief', async (req, res) => {
        if ((req as { method?: string }).method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          const chunks: Uint8Array[] = []
          for await (const chunk of req) {
            chunks.push(new Uint8Array(chunk as ArrayBuffer))
          }
          const totalLen = chunks.reduce((s, c) => s + c.length, 0)
          const raw = new Uint8Array(totalLen)
          let offset = 0
          for (const c of chunks) { raw.set(c, offset); offset += c.length }

          const contentType = (req.headers['content-type'] ?? '') as string

          if (contentType.includes('multipart/form-data')) {
            const boundaryMatch = contentType.match(/boundary=(.+)/)
            if (!boundaryMatch) {
              res.writeHead(400, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'Missing boundary' }))
              return
            }

            const boundary = boundaryMatch[1]
            const parts = parseMultipart(raw, boundary)
            const decoder = new TextDecoder()
            const productName = parts.find(p => p.name === 'productName')?.data
              ? decoder.decode(parts.find(p => p.name === 'productName')!.data)
              : 'untitled'
            const safeName = productName.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase()
            const assetsDir = `docs/product-design/${safeName}`
            const uploaded: { name: string; size: number; path: string }[] = []

            for (const part of parts) {
              if (!part.filename) continue
              const filePath = `${assetsDir}/${part.filename}`
              const fullPath = resolve(projectRoot, filePath)

              if (!fullPath.startsWith(projectRoot)) continue

              await mkdir(dirname(fullPath), { recursive: true })
              await writeFile(fullPath, part.data)
              uploaded.push({ name: part.filename, size: part.data.length, path: filePath })
            }

            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ ok: true, assetsDir, uploaded }))
          } else {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Content-Type must be multipart/form-data' }))
          }
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: String(err) }))
        }
      })

    },
  }
}

interface MultipartPart {
  name: string
  filename?: string
  data: Uint8Array
}

function findInBuffer(haystack: Uint8Array, needle: Uint8Array, start: number): number {
  for (let i = start; i <= haystack.length - needle.length; i++) {
    let match = true
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) { match = false; break }
    }
    if (match) return i
  }
  return -1
}

function parseMultipart(raw: Uint8Array, boundary: string): MultipartPart[] {
  const encoder = new TextEncoder()
  const decoder = new TextDecoder()
  const parts: MultipartPart[] = []
  const sep = encoder.encode(`--${boundary}`)

  let pos = 0
  while (pos < raw.length) {
    const sepIdx = findInBuffer(raw, sep, pos)
    if (sepIdx < 0) break

    const afterSep = sepIdx + sep.length
    const nextSep = findInBuffer(raw, sep, afterSep + 2)
    if (nextSep < 0) break

    const partSlice = raw.subarray(afterSep, nextSep)
    const headerMarker = encoder.encode('\r\n\r\n')
    const headerEnd = findInBuffer(partSlice, headerMarker, 0)
    if (headerEnd < 0) { pos = nextSep; continue }

    const headers = decoder.decode(partSlice.subarray(0, headerEnd))
    const bodyStart = headerEnd + 4
    const bodyEnd = partSlice.length >= 2 ? partSlice.length - 2 : partSlice.length
    const body = partSlice.subarray(bodyStart, bodyEnd)

    const nameMatch = headers.match(/name="([^"]+)"/)
    const filenameMatch = headers.match(/filename="([^"]+)"/)

    if (nameMatch) {
      parts.push({
        name: nameMatch[1],
        filename: filenameMatch?.[1],
        data: body,
      })
    }

    pos = nextSep
  }

  return parts
}

function readBody(req: import('node:http').IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer | undefined) => {
      if (chunk) chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')))
    req.on('error', () => reject(new Error('Failed to read request body')))
  })
}
