/**
 * @file Wizard step for connecting Schwarzgewalt to Figma via FigmaKraftwerk
 * @module components/step-mcp
 * @category wizard
 * @last-updated 2026-03-06T14:19:59Z
 * @last-model gpt-5-codex
 * @last-change edited
 */
import { useEffect, useState } from 'react'
import type { WizardAction, WizardState } from '../types/wizard'
import { MainStep, isValidChannelId } from '../types/wizard'
import type { AvailableFigmaFont } from '../types/figma-fonts'
import { InfoBox } from './ui/InfoBox'

interface StepMcpProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

interface FigmaApiResponse {
  ok?: boolean
  error?: string
  result?: unknown
  status?: {
    connected?: boolean
    channel?: string | null
  }
}

export function StepMcp({ state, dispatch }: StepMcpProps) {
  const [isConnectingDesktop, setIsConnectingDesktop] = useState(false)
  const [isConnectingChannel, setIsConnectingChannel] = useState(false)

  useEffect(() => {
    let cancelled = false

    const syncStatus = async () => {
      try {
        const response = await callFigmaTool('get_connection_status')
        if (cancelled || !response.ok) {
          return
        }

        const connected = response.status?.connected === true
        dispatch({ type: 'SET_FIGMA_DESKTOP_CONNECTED', connected })

        if (!connected) {
          return
        }

        const joinedChannel = response.status?.channel ?? ''
        if (joinedChannel && joinedChannel === state.figmaChannelId) {
          dispatch({ type: 'SET_FIGMA_CONNECTED', connected: true })
          dispatch({ type: 'CONFIRM_MAIN_STEP', step: MainStep.FigmaConnection })
          await loadAvailableFonts(dispatch)
        }
      } catch {
        // Ignore passive status sync failures on first render.
      }
    }

    void syncStatus()

    return () => {
      cancelled = true
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only: typing channel ID must not trigger reconnect
  }, [dispatch])

  const handleDesktopConnect = async () => {
    if (state.figmaDesktopConnected) {
      setIsConnectingDesktop(true)
      try {
        await callFigmaTool('disconnect_from_figma')
        dispatch({ type: 'SET_FIGMA_DESKTOP_CONNECTED', connected: false })
        dispatch({ type: 'SET_FIGMA_CONNECTED', connected: false })
        dispatch({ type: 'SET_FIGMA_CONNECTION_ERROR', error: null })
      } catch (error) {
        dispatch({
          type: 'SET_FIGMA_CONNECTION_ERROR',
          error: toErrorMessage(error, 'Could not stop the Figma bridge.'),
        })
      } finally {
        setIsConnectingDesktop(false)
      }
      return
    }

    setIsConnectingDesktop(true)
    dispatch({ type: 'SET_FIGMA_CONNECTION_ERROR', error: null })

    try {
      const response = await callFigmaTool('connect_to_figma', { port: 3055 })

      if (!response.ok) {
        throw new Error(response.error ?? 'Figma Desktop connection failed.')
      }

      dispatch({ type: 'SET_FIGMA_DESKTOP_CONNECTED', connected: true })
    } catch (error) {
      const message = toErrorMessage(error, 'Could not connect to Figma Desktop.')
      dispatch({ type: 'SET_FIGMA_DESKTOP_CONNECTED', connected: false })
      dispatch({ type: 'SET_FIGMA_CONNECTION_ERROR', error: message })
    } finally {
      setIsConnectingDesktop(false)
    }
  }

  const handleChannelConnect = async () => {
    const channelId = state.figmaChannelId.trim()
    if (!channelId) {
      dispatch({ type: 'SET_FIGMA_CONNECTION_ERROR', error: 'Channel ID is required.' })
      return
    }
    if (!isValidChannelId(channelId)) {
      dispatch({ type: 'SET_FIGMA_CONNECTION_ERROR', error: 'Invalid channel ID format. Expected 6-12 lowercase alphanumeric characters.' })
      return
    }

    setIsConnectingChannel(true)
    dispatch({ type: 'SET_FIGMA_CONNECTION_ERROR', error: null })

    try {
      const response = await callFigmaTool('join_channel', { channel: channelId })

      if (!response.ok) {
        throw new Error(response.error ?? 'Channel connection failed.')
      }

      dispatch({ type: 'SET_FIGMA_CONNECTED', connected: true })
      dispatch({ type: 'CONFIRM_MAIN_STEP', step: MainStep.FigmaConnection })
      await loadAvailableFonts(dispatch)
      dispatch({ type: 'SET_MAIN_STEP', step: MainStep.DesignSystem })
    } catch (error) {
      dispatch({ type: 'SET_FIGMA_CONNECTED', connected: false })
      dispatch({
        type: 'SET_FIGMA_CONNECTION_ERROR',
        error: toErrorMessage(error, 'Channel connection failed.'),
      })
    } finally {
      setIsConnectingChannel(false)
    }
  }

  const channelReady = state.figmaDesktopConnected
  const success = state.figmaConnected
  const error = state.figmaConnectionError
  const desktopButtonLabel = isConnectingDesktop
    ? state.figmaDesktopConnected ? 'Stopping Bridge...' : 'Starting Server...'
    : state.figmaDesktopConnected
      ? 'Stop Plugin Bridge'
      : 'Connect to Figma'
  const desktopStatusMessage = isConnectingDesktop
    ? state.figmaDesktopConnected
      ? 'Closing plugin bridge and resetting the wizard lock.'
      : 'Server started. Waiting for plugin-ready connection.'
    : state.figmaDesktopConnected
      ? 'Connection ready. Click again to stop the bridge.'
      : 'Start the bridge to enable plugin channel entry.'

  return (
    <div className="h-full flex flex-col gap-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-bone text-sm font-medium mb-0.5">Figma Connection</h2>
        <p className="text-ash/50 text-[11px]">
          Connect Schwarzgewalt to FigmaKraftwerk first. The rest of the wizard unlocks only after a valid plugin channel is joined.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] gap-6">
        <section className="border border-ash/10 rounded-default p-5 bg-obsidian/60">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.24em] text-ash/40 mb-2">Step 1</div>
              <h3 className="text-bone text-sm font-medium">Connect to Figma</h3>
              <p className="text-ash/50 text-[11px] mt-1 leading-relaxed">
                Starts the FigmaKraftwerk bridge handshake. Once Figma Desktop is reachable, the channel field below becomes active.
              </p>
            </div>

            <StatusPill
              label={state.figmaDesktopConnected ? 'Desktop Ready' : 'Waiting'}
              tone={state.figmaDesktopConnected ? 'success' : 'muted'}
            />
          </div>

          <button
            onClick={handleDesktopConnect}
            disabled={isConnectingDesktop}
            className="
              mt-5 inline-flex items-center justify-center px-5 py-3 rounded-default
              text-xs font-bold uppercase tracking-[0.18em]
              bg-ash text-obsidian hover:opacity-90 transition-all duration-150
              disabled:opacity-40 disabled:cursor-not-allowed
            "
          >
            {desktopButtonLabel}
          </button>

          <div className="mt-3 text-[11px] text-ash/50">
            {desktopStatusMessage}
          </div>
        </section>

        <section className="border border-ash/10 rounded-default p-5 bg-obsidian/60">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.24em] text-ash/40 mb-2">Step 2</div>
              <h3 className="text-bone text-sm font-medium">Join Plugin Channel</h3>
              <p className="text-ash/50 text-[11px] mt-1 leading-relaxed">
                Paste the channel ID from the Figma plugin, then connect Schwarzgewalt to that exact session.
              </p>
            </div>

            <StatusPill
              label={success ? 'Success' : error ? 'Error' : 'Locked'}
              tone={success ? 'success' : error ? 'error' : 'muted'}
            />
          </div>

          <div className="mt-5 flex items-stretch gap-3">
            <input
              type="text"
              value={state.figmaChannelId}
              disabled={!channelReady || isConnectingChannel}
              onChange={(event) => {
                dispatch({ type: 'SET_FIGMA_CHANNEL_ID', channelId: event.target.value })
              }}
              placeholder={channelReady ? 'Paste channel ID from plugin' : 'Connect to Figma first'}
              className="
                min-w-0 flex-1 rounded-default border border-ash/15 bg-black/20 px-4 py-3
                text-sm text-bone outline-none transition-colors
                placeholder:text-ash/25 focus:border-ash/40
                disabled:cursor-not-allowed disabled:text-ash/20 disabled:bg-black/10
              "
            />

            <button
              onClick={handleChannelConnect}
              disabled={!channelReady || !state.figmaChannelId.trim() || isConnectingChannel}
              className="
                shrink-0 px-5 py-3 rounded-default text-xs font-bold uppercase tracking-[0.18em]
                bg-bone text-obsidian transition-all duration-150 hover:bg-ash
                disabled:bg-ash/10 disabled:text-ash/20 disabled:cursor-not-allowed
              "
            >
              {isConnectingChannel ? 'Connecting...' : success ? 'Connected' : 'Connect'}
            </button>
          </div>

          <div className="mt-3 min-h-5 text-[11px]">
            {success && (
              <span className="text-green-400">
                Success. Wizard unlocked and ready for token generation.
              </span>
            )}
            {!success && error && (
              <span className="text-red-400">
                {error}
              </span>
            )}
          </div>
        </section>
      </div>

      <InfoBox>
        Start the FigmaKraftwerk socket/plugin flow first, then copy the channel ID from the plugin UI into Schwarzgewalt. If the channel join fails, the wizard remains locked and the returned error stays visible here.
      </InfoBox>
    </div>
  )
}

async function loadAvailableFonts(dispatch: React.Dispatch<WizardAction>) {
  dispatch({ type: 'SET_FIGMA_FONTS_LOADING', loading: true })
  dispatch({ type: 'SET_FIGMA_FONTS_ERROR', error: null })

  try {
    const response = await callFigmaTool('use_figma', {
      code: `
        const fonts = await figma.listAvailableFontsAsync();
        const result = fonts.map(f => ({
          family: f.fontName.family,
          style: f.fontName.style,
        }));
        return json.safe(result);
      `,
      description: 'List available fonts',
    })
    if (!response.ok) {
      throw new Error(response.error ?? 'Could not load available Figma fonts.')
    }

    dispatch({ type: 'SET_FIGMA_AVAILABLE_FONTS', fonts: parseAvailableFonts(response.result) })
  } catch (error) {
    dispatch({
      type: 'SET_FIGMA_FONTS_ERROR',
      error: toErrorMessage(error, 'Could not load available Figma fonts.'),
    })
    dispatch({ type: 'SET_FIGMA_AVAILABLE_FONTS', fonts: [] })
  } finally {
    dispatch({ type: 'SET_FIGMA_FONTS_LOADING', loading: false })
  }
}

function normalizeFontToken(value: string): string {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, '')
}

function inferWeightFromStyleName(style: string): number {
  const normalized = normalizeFontToken(style)

  if (normalized.includes('thin') || normalized.includes('hairline')) return 100
  if (normalized.includes('extralight') || normalized.includes('ultralight')) return 200
  if (normalized.includes('light')) return 300
  if (normalized.includes('book') || normalized.includes('regular') || normalized.includes('roman') || normalized.includes('normal')) return 400
  if (normalized.includes('medium')) return 500
  if (normalized.includes('semibold') || normalized.includes('demibold')) return 600
  if (normalized === 'bold' || normalized.endsWith('bold')) return 700
  if (normalized.includes('extrabold') || normalized.includes('ultrabold') || normalized.includes('heavy')) return 800
  if (normalized.includes('black')) return 900

  return 400
}

function parseAvailableFonts(result: unknown): AvailableFigmaFont[] {
  const rawFonts = Array.isArray(result)
    ? result
    : (result as { fonts?: Array<{ family?: string; style?: string }> } | undefined)?.fonts

  if (!Array.isArray(rawFonts)) {
    return []
  }

  const grouped = new Map<string, { styles: Set<string>; weights: Set<number>; italic: boolean }>()

  for (const rawFont of rawFonts as Array<{ family?: string; style?: string }>) {
    const family = typeof rawFont.family === 'string' ? rawFont.family.trim() : ''
    const style = typeof rawFont.style === 'string' ? rawFont.style.trim() : ''
    if (!family || !style) {
      continue
    }

    const current = grouped.get(family) ?? {
      styles: new Set<string>(),
      weights: new Set<number>(),
      italic: false,
    }

    current.styles.add(style)
    current.weights.add(inferWeightFromStyleName(style))
    current.italic = current.italic || normalizeFontToken(style).includes('italic')
    grouped.set(family, current)
  }

  return Array.from(grouped.entries())
    .map(([family, value]) => ({
      family,
      styles: Array.from(value.styles).sort((left, right) => left.localeCompare(right)),
      weights: Array.from(value.weights).sort((left, right) => left - right),
      italic: value.italic,
    }))
    .sort((left, right) => left.family.localeCompare(right.family))
}

function StatusPill({ label, tone }: { label: string; tone: 'muted' | 'success' | 'error' }) {
  const toneClass = tone === 'success'
    ? 'border-green-400/30 bg-green-400/10 text-green-300'
    : tone === 'error'
      ? 'border-red-400/30 bg-red-400/10 text-red-300'
      : 'border-ash/10 bg-black/10 text-ash/40'

  return (
    <div className={`rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] ${toneClass}`}>
      {label}
    </div>
  )
}

async function callFigmaTool(tool: string, params?: Record<string, unknown>): Promise<FigmaApiResponse> {
  const response = await fetch('/api/figma', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool, params }),
  })

  return response.json() as Promise<FigmaApiResponse>
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message
  }

  if (typeof error === 'string' && error.length > 0) {
    return error
  }

  return fallback
}
