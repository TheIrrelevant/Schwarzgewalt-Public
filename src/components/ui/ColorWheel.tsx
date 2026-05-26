/**
 * @file HSL color wheel component for hue selection
 * @module components/ui/ColorWheel
 * @category component
 */

import { useRef, useCallback } from 'react'
import type { HarmonyResult } from '../../core/theming/color-utils'
import { hexToHsl } from '../../core/theming/color-utils'

interface ColorWheelProps {
  baseHex: string
  harmony: HarmonyResult
  size?: number
  onBaseHueChange: (hue: number) => void
  activeLabel?: string
  allColors?: { primary: string; secondary: string; accent: string }
  activeColor?: 'primary' | 'secondary' | 'accent'
}

function hueToPosition(hue: number, saturation: number, radius: number, center: number): { x: number; y: number } {
  const angle = ((hue - 90) * Math.PI) / 180
  const dist = (saturation / 100) * radius * 0.85
  return {
    x: center + dist * Math.cos(angle),
    y: center + dist * Math.sin(angle),
  }
}

const COLOR_LABELS: Record<string, string> = { primary: 'P', secondary: 'S', accent: 'A' }

export function ColorWheel({ baseHex, harmony, size = 200, onBaseHueChange, activeLabel, allColors, activeColor }: ColorWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const radius = size / 2
  const { h: activeHue, s: baseSat } = hexToHsl(baseHex)

  const getHueFromEvent = useCallback((e: React.MouseEvent | MouseEvent) => {
    const el = wheelRef.current
    if (!el) return null
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = e.clientX - cx
    const dy = e.clientY - cy
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist < 5) return null
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90
    if (angle < 0) angle += 360
    return angle
  }, [])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true
    const hue = getHueFromEvent(e)
    if (hue !== null) onBaseHueChange(Math.round(hue))

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const hue = getHueFromEvent(e)
      if (hue !== null) onBaseHueChange(Math.round(hue))
    }

    const handleMouseUp = () => {
      isDragging.current = false
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }, [getHueFromEvent, onBaseHueChange])

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={wheelRef}
        className="relative cursor-crosshair select-none"
        style={{ width: size, height: size }}
        onMouseDown={handleMouseDown}
      >
        {/* Wheel gradient */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(from 0deg, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))`,
          }}
        />
        {/* White fade to center */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.0) 70%)',
          }}
        />
        {/* Dark ring overlay */}
        <div className="absolute inset-0 rounded-full ring-1 ring-white/10" />

        {/* Connection lines between harmony dots */}
        <svg className="absolute inset-0" width={size} height={size}>
          {harmony.angles.length > 1 && (
            <polygon
              points={harmony.angles
                .map(angle => {
                  const pos = hueToPosition(angle, baseSat || 70, radius, radius)
                  return `${pos.x},${pos.y}`
                })
                .join(' ')}
              fill="none"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1"
            />
          )}
        </svg>

        {/* Harmony dots */}
        {harmony.colors.map((color, i) => {
          const angle = harmony.angles[i]
          const sat = i === 0 ? (baseSat || 70) : (baseSat || 70)
          const pos = hueToPosition(angle, sat, radius, radius)
          const isBase = i === 0

          return (
            <div
              key={i}
              className="absolute rounded-full border-2 transition-transform"
              style={{
                width: isBase ? 20 : 14,
                height: isBase ? 20 : 14,
                backgroundColor: color,
                borderColor: isBase ? '#FFFFFF' : 'rgba(255,255,255,0.7)',
                left: pos.x - (isBase ? 10 : 7),
                top: pos.y - (isBase ? 10 : 7),
                boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
                zIndex: isBase ? 10 : 5,
              }}
            />
          )
        })}

        {/* All color cursors — inactive ones small, active one large with label */}
        {allColors && activeColor ? (
          (['primary', 'secondary', 'accent'] as const).map(key => {
            const hex = allColors[key]
            const { h, s } = hexToHsl(hex)
            const pos = hueToPosition(h, s || 70, radius, radius)
            const isActive = key === activeColor

            return (
              <div
                key={key}
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: isActive ? 26 : 16,
                  height: isActive ? 26 : 16,
                  backgroundColor: hex,
                  borderWidth: isActive ? 3 : 2,
                  borderStyle: 'solid',
                  borderColor: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.6)',
                  left: pos.x - (isActive ? 13 : 8),
                  top: pos.y - (isActive ? 13 : 8),
                  boxShadow: isActive
                    ? '0 0 0 2px rgba(0,0,0,0.3), 0 0 10px rgba(255,255,255,0.25)'
                    : '0 1px 4px rgba(0,0,0,0.4)',
                  zIndex: isActive ? 20 : 15,
                }}
              >
                <span className={`absolute inset-0 flex items-center justify-center font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] ${isActive ? 'text-[8px]' : 'text-[6px]'}`}>
                  {COLOR_LABELS[key]}
                </span>
              </div>
            )
          })
        ) : (
          (() => {
            const cursorPos = hueToPosition(activeHue, baseSat || 70, radius, radius)
            return (
              <div
                className="absolute rounded-full border-[3px] border-white pointer-events-none"
                style={{
                  width: 26, height: 26,
                  backgroundColor: baseHex,
                  left: cursorPos.x - 13,
                  top: cursorPos.y - 13,
                  boxShadow: '0 0 0 2px rgba(0,0,0,0.3), 0 0 10px rgba(255,255,255,0.25)',
                  zIndex: 20,
                }}
              >
                {activeLabel && (
                  <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                    {activeLabel}
                  </span>
                )}
              </div>
            )
          })()
        )}
      </div>

      {/* Color swatches bar */}
      <div className="flex gap-1">
        {harmony.colors.map((color, i) => (
          <div
            key={i}
            className="h-6 rounded transition-all"
            style={{
              backgroundColor: color,
              width: i === 0 ? 40 : 28,
              border: i === 0 ? '2px solid rgba(255,255,255,0.5)' : '1px solid rgba(255,255,255,0.15)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
