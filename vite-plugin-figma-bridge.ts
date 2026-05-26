/**
 * @file Vite plugin exposing a minimal FigmaKraftwerk bridge to the browser
 * @module config/vite-plugin-figma-bridge
 * @category config
 * @last-updated 2026-03-08T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change normalize MCP-style Figma tool aliases and runtime parameter drift
 */

import type { Plugin } from 'vite'
import { spawn, type ChildProcess } from 'node:child_process'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { WebSocket } from 'ws'

const FIGMA_SOCKET_PORT = 3055
const FIGMA_SERVER_ROOT = resolve(process.cwd(), '../Kraftwerk')
const FIGMA_SOCKET_ENTRY = resolve(FIGMA_SERVER_ROOT, 'scripts/socket-server.mjs')

interface BridgeState {
  channel: string | null
  ws: WebSocket | null
  socketProcess: ChildProcess | null
}

const TOOL_TO_COMMAND_MAP: Record<string, string> = {
  'variables.import_from_json': 'import_variables',
  'variables.export_to_json': 'export_variables',
  'styles.create_text_style': 'create_text_style',
  'styles.apply_to_text': 'apply_text_style',
  'components.get_children': 'get_component_children',
  'components.set_child_override': 'set_child_override',
  'components.color_icon': 'color_icon_component',
  'components.reset_child_overrides': 'reset_child_overrides',
}

const COMMAND_TIMEOUT_MS: Record<string, number> = {
  import_variables: 180000,
  export_variables: 30000,
  use_figma: 120000,
}

export function figmaBridgePlugin(): Plugin {
  const state: BridgeState = {
    channel: null,
    ws: null,
    socketProcess: null,
  }

  return {
    name: 'schwarzgewalt-figma-bridge',
    configureServer(server) {
      server.httpServer?.once('close', () => {
        teardownBridge(state)
      })

      server.middlewares.use('/api/figma', async (req, res) => {
        if ((req as { method?: string }).method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
          return
        }

        try {
          const body = await readBody(req)
          const { tool, params } = JSON.parse(body) as { tool?: string; params?: Record<string, unknown> }

          if (!tool) {
            res.writeHead(400, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ ok: false, error: 'tool is required' }))
            return
          }

          const result = await runFigmaTool(state, tool, params ?? {})
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ ok: true, ...result }))
        } catch (error) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({
            ok: false,
            error: error instanceof Error ? error.message : String(error),
          }))
        }
      })
    },
  }
}

async function runFigmaTool(
  state: BridgeState,
  tool: string,
  params: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  switch (tool) {
    case 'connect_to_figma':
      await ensureSocketServer(state)
      await ensureWsConnection(state)
      return {
        result: `Connected to Figma WebSocket bridge on port ${FIGMA_SOCKET_PORT}`,
        status: getBridgeStatus(state),
      }

    case 'join_channel': {
      const channel = typeof params.channel === 'string' ? params.channel.trim() : ''
      if (!channel) {
        throw new Error('Channel ID is required.')
      }

      await ensureSocketServer(state)
      await ensureWsConnection(state)
      await joinChannel(state, channel)
      return {
        result: `Joined channel: ${channel}`,
        status: getBridgeStatus(state),
      }
    }

    case 'get_connection_status':
      return {
        result: 'ok',
        status: getBridgeStatus(state),
      }

    case 'disconnect_from_figma':
      teardownBridge(state)
      return {
        result: 'Figma bridge stopped.',
        status: getBridgeStatus(state),
      }

    default:
      await ensureSocketServer(state)
      await ensureWsConnection(state)
      return sendCommandToChannel(
        state,
        TOOL_TO_COMMAND_MAP[tool] ?? tool,
        normalizeToolParams(tool, params),
      )
  }
}

function normalizeToolParams(
  tool: string,
  params: Record<string, unknown>,
): Record<string, unknown> {
  const normalized = { ...params }

  if (tool === 'styles.apply_to_text' || tool === 'apply_text_style') {
    if (typeof normalized.styleId === 'string' && typeof normalized.textStyleId !== 'string') {
      normalized.textStyleId = normalized.styleId
    }
  }

  if (tool === 'create_component_instance') {
    if (typeof normalized.componentId === 'string' && typeof normalized.componentKey !== 'string') {
      normalized.componentKey = normalized.componentId
    }
    if (typeof normalized.nodeId === 'string' && typeof normalized.componentKey !== 'string') {
      normalized.componentKey = normalized.nodeId
    }
  }

  if (tool === 'add_component_property') {
    if (typeof normalized.componentId === 'string' && typeof normalized.nodeId !== 'string') {
      normalized.nodeId = normalized.componentId
    }
    if (typeof normalized.name === 'string' && typeof normalized.propertyName !== 'string') {
      normalized.propertyName = normalized.name
    }
    if (Array.isArray(normalized.options) && !('defaultValue' in normalized)) {
      const firstOption = normalized.options[0]
      if (typeof firstOption === 'string') {
        normalized.defaultValue = firstOption
      }
    }
  }

  if (tool === 'set_instance_properties' && typeof normalized.instanceId === 'string' && typeof normalized.nodeId !== 'string') {
    normalized.nodeId = normalized.instanceId
  }

  return normalized
}

async function sendCommandToChannel(
  state: BridgeState,
  command: string,
  params: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const ws = state.ws
  const channel = state.channel

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma bridge.')
  }

  if (!channel) {
    throw new Error('No joined Figma channel.')
  }

  const requestId = randomUUID()
  const timeoutMs = COMMAND_TIMEOUT_MS[command] ?? 15000

  return new Promise<Record<string, unknown>>((resolvePromise, rejectPromise) => {
    const timeout = setTimeout(() => {
      cleanup()
      rejectPromise(new Error(`Timed out while executing "${command}".`))
    }, timeoutMs)

    const cleanup = () => {
      clearTimeout(timeout)
      ws.off('message', onMessage)
      ws.off('error', onError)
    }

    const onError = (error: Error) => {
      cleanup()
      rejectPromise(error)
    }

    const onMessage = (raw: WebSocket.RawData) => {
      try {
        const payload = JSON.parse(raw.toString()) as {
          type?: string
          channel?: string
          message?: {
            id?: string
            result?: unknown
            error?: string
          } | string
        }

        if (payload.type === 'error') {
          cleanup()
          rejectPromise(new Error(typeof payload.message === 'string' ? payload.message : 'Figma command failed.'))
          return
        }

        if (payload.type !== 'broadcast' || payload.channel !== channel) {
          return
        }

        if (!payload.message || typeof payload.message === 'string') {
          return
        }

        if (payload.message.id !== requestId) {
          return
        }

        // The socket server echoes our outbound command back to the sender as a broadcast.
        // Ignore that echo and wait for the plugin's real response payload.
        if (!('result' in payload.message) && !payload.message.error) {
          return
        }

        cleanup()

        if (payload.message.error) {
          rejectPromise(new Error(payload.message.error))
          return
        }

        resolvePromise({
          result: payload.message.result ?? null,
          status: getBridgeStatus(state),
        })
      } catch (error) {
        cleanup()
        rejectPromise(error instanceof Error ? error : new Error(String(error)))
      }
    }

    ws.on('message', onMessage)
    ws.on('error', onError)
    ws.send(JSON.stringify({
      id: requestId,
      type: 'message',
      channel,
      message: {
        id: requestId,
        command,
        params: {
          ...params,
          commandId: requestId,
        },
      },
    }))
  })
}

async function ensureSocketServer(state: BridgeState): Promise<void> {
  if (await isSocketHealthy()) {
    return
  }

  if (!state.socketProcess) {
    state.socketProcess = spawn(process.execPath, [FIGMA_SOCKET_ENTRY], {
      cwd: FIGMA_SERVER_ROOT,
      env: { ...process.env, PORT: String(FIGMA_SOCKET_PORT) },
      stdio: 'pipe',
    })

    const socketProcess = state.socketProcess
    socketProcess.on('exit', () => {
      state.socketProcess = null
    })
  }

  const started = await waitForSocketHealth(5000)
  if (!started) {
    throw new Error('FigmaKraftwerk socket relay did not start on port 3055.')
  }
}

async function ensureWsConnection(state: BridgeState): Promise<void> {
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    return
  }

  if (state.ws) {
    try {
      state.ws.terminate()
    } catch {
      // ignore stale socket teardown errors
    }
    state.ws = null
    state.channel = null
  }

  state.ws = await openWebSocket(`ws://localhost:${FIGMA_SOCKET_PORT}`)
  state.ws.on('close', () => {
    state.ws = null
    state.channel = null
  })
}

async function joinChannel(state: BridgeState, channel: string): Promise<void> {
  const ws = state.ws
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma bridge.')
  }

  await new Promise<void>((resolvePromise, rejectPromise) => {
    const timeout = setTimeout(() => {
      cleanup()
      rejectPromise(new Error(`Timed out while joining channel "${channel}".`))
    }, 4000)

    const cleanup = () => {
      clearTimeout(timeout)
      ws.off('message', onMessage)
      ws.off('error', onError)
    }

    const onError = (error: Error) => {
      cleanup()
      rejectPromise(error)
    }

    const onMessage = (raw: WebSocket.RawData) => {
      try {
        const payload = JSON.parse(raw.toString()) as {
          type?: string
          channel?: string
          message?: unknown
        }

        if (payload.type === 'error') {
          cleanup()
          rejectPromise(new Error(typeof payload.message === 'string' ? payload.message : 'Join failed.'))
          return
        }

        if (payload.type !== 'system' || payload.channel !== channel) {
          return
        }

        if (typeof payload.message === 'string' && payload.message.includes(`Joined channel: ${channel}`)) {
          state.channel = channel
          cleanup()
          resolvePromise()
        }
      } catch (error) {
        cleanup()
        rejectPromise(error instanceof Error ? error : new Error(String(error)))
      }
    }

    ws.on('message', onMessage)
    ws.on('error', onError)
    ws.send(JSON.stringify({ type: 'join', channel }))
  })
}

function getBridgeStatus(state: BridgeState) {
  return {
    connected: state.ws?.readyState === WebSocket.OPEN,
    channel: state.channel,
  }
}

async function isSocketHealthy(): Promise<boolean> {
  try {
    const response = await fetch(`http://localhost:${FIGMA_SOCKET_PORT}/health`)
    return response.ok
  } catch {
    return false
  }
}

async function waitForSocketHealth(timeoutMs: number): Promise<boolean> {
  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    if (await isSocketHealthy()) {
      return true
    }

    await new Promise((resolvePromise) => setTimeout(resolvePromise, 150))
  }

  return false
}

function openWebSocket(url: string): Promise<WebSocket> {
  return new Promise((resolvePromise, rejectPromise) => {
    const ws = new WebSocket(url)

    const cleanup = () => {
      ws.off('open', onOpen)
      ws.off('error', onError)
    }

    const onOpen = () => {
      cleanup()
      resolvePromise(ws)
    }

    const onError = (error: Error) => {
      cleanup()
      rejectPromise(error)
    }

    ws.on('open', onOpen)
    ws.on('error', onError)
  })
}

function teardownBridge(state: BridgeState) {
  if (state.ws) {
    try {
      state.ws.close()
    } catch {
      // ignore close failures during shutdown
    }
    state.ws = null
  }

  if (state.socketProcess) {
    state.socketProcess.kill()
    state.socketProcess = null
  }

  state.channel = null
}

function readBody(req: import('node:http').IncomingMessage): Promise<string> {
  return new Promise((resolvePromise, rejectPromise) => {
    let body = ''

    req.on('data', (chunk: Buffer | string) => {
      body += typeof chunk === 'string' ? chunk : chunk.toString('utf-8')
    })
    req.on('end', () => resolvePromise(body))
    req.on('error', () => rejectPromise(new Error('Failed to read request body')))
  })
}
