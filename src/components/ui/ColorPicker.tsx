/**
 * @file Color picker component with spectrum selection
 * @module components/ui/ColorPicker
 * @category component
 */

import { useRef, useState, useCallback, useEffect } from 'react'
import { hsvToHex, hexToHsv } from '../../core/theming/color-utils'

interface ColorPickerProps {
  value: string
  onChange: (hex: string) => void
  onClose: () => void
}

const SV_SIZE = 160
const HUE_WIDTH = 16
const HUE_HEIGHT = SV_SIZE

export function ColorPicker({ value, onChange, onClose }: ColorPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svRef = useRef<HTMLCanvasElement>(null)
  const hueRef = useRef<HTMLCanvasElement>(null)
  const [hsv, setHsv] = useState(() => hexToHsv(value))
  const [hexInput, setHexInput] = useState(value)
  const draggingSV = useRef(false)
  const draggingHue = useRef(false)

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  // Draw SV square
  useEffect(() => {
    const canvas = svRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const w = SV_SIZE, h = SV_SIZE

    // Hue base color
    const hueColor = hsvToHex(hsv.h, 1, 1)

    // Horizontal: white to hue
    const gradH = ctx.createLinearGradient(0, 0, w, 0)
    gradH.addColorStop(0, '#FFFFFF')
    gradH.addColorStop(1, hueColor)
    ctx.fillStyle = gradH
    ctx.fillRect(0, 0, w, h)

    // Vertical: transparent to black
    const gradV = ctx.createLinearGradient(0, 0, 0, h)
    gradV.addColorStop(0, 'rgba(0,0,0,0)')
    gradV.addColorStop(1, '#000000')
    ctx.fillStyle = gradV
    ctx.fillRect(0, 0, w, h)
  }, [hsv.h])

  // Draw hue strip
  useEffect(() => {
    const canvas = hueRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const grad = ctx.createLinearGradient(0, 0, 0, HUE_HEIGHT)
    for (let i = 0; i <= 360; i += 60) {
      grad.addColorStop(i / 360, `hsl(${i}, 100%, 50%)`)
    }
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, HUE_WIDTH, HUE_HEIGHT)
  }, [])

  const updateFromSV = useCallback((e: React.MouseEvent | MouseEvent) => {
    const canvas = svRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = Math.max(0, Math.min(SV_SIZE, e.clientX - rect.left))
    const y = Math.max(0, Math.min(SV_SIZE, e.clientY - rect.top))
    const s = x / SV_SIZE
    const v = 1 - y / SV_SIZE
    const newHsv = { ...hsv, s, v }
    setHsv(newHsv)
    const hex = hsvToHex(newHsv.h, newHsv.s, newHsv.v)
    setHexInput(hex)
    onChange(hex)
  }, [hsv, onChange])

  const updateFromHue = useCallback((e: React.MouseEvent | MouseEvent) => {
    const canvas = hueRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const y = Math.max(0, Math.min(HUE_HEIGHT, e.clientY - rect.top))
    const h = (y / HUE_HEIGHT) * 360
    const newHsv = { ...hsv, h }
    setHsv(newHsv)
    const hex = hsvToHex(newHsv.h, newHsv.s, newHsv.v)
    setHexInput(hex)
    onChange(hex)
  }, [hsv, onChange])

  const handleSVMouseDown = useCallback((e: React.MouseEvent) => {
    draggingSV.current = true
    updateFromSV(e)
    const move = (e: MouseEvent) => { if (draggingSV.current) updateFromSV(e) }
    const up = () => { draggingSV.current = false; window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }, [updateFromSV])

  const handleHueMouseDown = useCallback((e: React.MouseEvent) => {
    draggingHue.current = true
    updateFromHue(e)
    const move = (e: MouseEvent) => { if (draggingHue.current) updateFromHue(e) }
    const up = () => { draggingHue.current = false; window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }, [updateFromHue])

  const handleHexChange = useCallback((val: string) => {
    setHexInput(val)
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      const newHsv = hexToHsv(val)
      setHsv(newHsv)
      onChange(val.toUpperCase())
    }
  }, [onChange])

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text').trim()
    const hex = text.startsWith('#') ? text : `#${text}`
    if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
      e.preventDefault()
      handleHexChange(hex)
    }
  }, [handleHexChange])

  // Sync when value changes externally (deferred to avoid cascading render)
  useEffect(() => {
    if (!(/^#[0-9a-fA-F]{6}$/.test(value))) return
    queueMicrotask(() => {
      setHsv(hexToHsv(value))
      setHexInput(value)
    })
  }, [value])

  const svX = hsv.s * SV_SIZE
  const svY = (1 - hsv.v) * SV_SIZE
  const hueY = (hsv.h / 360) * HUE_HEIGHT
  const currentHex = hsvToHex(hsv.h, hsv.s, hsv.v)

  return (
    <div ref={containerRef}
      className="absolute z-50 bg-[#1a1a1a] border border-ash/20 rounded-lg p-3 shadow-2xl flex flex-col gap-2.5"
      style={{ top: '100%', left: 0, marginTop: 4 }}
    >
      <div className="flex gap-2.5">
        {/* SV Square */}
        <div className="relative cursor-crosshair" style={{ width: SV_SIZE, height: SV_SIZE }}>
          <canvas ref={svRef} width={SV_SIZE} height={SV_SIZE} className="rounded" onMouseDown={handleSVMouseDown} />
          <div className="absolute pointer-events-none" style={{
            left: svX - 6, top: svY - 6,
            width: 12, height: 12,
            borderRadius: '50%',
            border: '2px solid white',
            boxShadow: '0 0 2px rgba(0,0,0,0.8)',
          }} />
        </div>

        {/* Hue Strip */}
        <div className="relative cursor-pointer" style={{ width: HUE_WIDTH, height: HUE_HEIGHT }}>
          <canvas ref={hueRef} width={HUE_WIDTH} height={HUE_HEIGHT} className="rounded" onMouseDown={handleHueMouseDown} />
          <div className="absolute pointer-events-none" style={{
            left: -2, top: hueY - 3,
            width: HUE_WIDTH + 4, height: 6,
            borderRadius: 3,
            border: '2px solid white',
            boxShadow: '0 0 2px rgba(0,0,0,0.8)',
          }} />
        </div>
      </div>

      {/* Hex Input + Preview */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded border border-ash/20 shrink-0" style={{ backgroundColor: currentHex }} />
        <input
          type="text"
          value={hexInput}
          onChange={(e) => handleHexChange(e.target.value)}
          onPaste={handlePaste}
          placeholder="#000000"
          maxLength={7}
          className="flex-1 bg-ash/8 text-bone text-xs font-mono px-2 py-1.5 rounded border border-ash/15 outline-none focus:border-ash/40 transition-colors"
        />
      </div>
    </div>
  )
}
