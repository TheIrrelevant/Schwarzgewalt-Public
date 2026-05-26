/**
 * @file Slider input field with label and value display
 * @module components/ui/SliderField
 * @category component
 * @last-updated 2026-03-06T14:22:57Z
 * @last-model gpt-5-codex
 * @last-change edited
 */
import { useEffect, useState } from 'react'

interface SliderFieldProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}

export function SliderField({ label, value, min, max, step = 1, unit, onChange }: SliderFieldProps) {
  const [inputValue, setInputValue] = useState(String(value))

  useEffect(() => {
    setInputValue(String(value))
  }, [value])

  const handleInputChange = (nextValue: string) => {
    setInputValue(nextValue)

    if (nextValue.trim() === '') {
      return
    }

    const parsed = Number(nextValue)
    if (Number.isNaN(parsed)) {
      return
    }

    const clamped = Math.min(Math.max(parsed, min), max)
    onChange(clamped)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-ash/60">{label}</span>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={inputValue}
            onChange={(event) => handleInputChange(event.target.value)}
            onBlur={() => setInputValue(String(value))}
            className="
              w-14 bg-transparent px-0 py-0
              text-right text-xs text-bone font-mono outline-none
              border-b border-ash/10 focus:border-ash/40 transition-colors
              [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none
            "
          />
          {unit && <span className="text-xs text-ash/40">{unit}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-ash h-1 bg-ash/10 rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ash"
      />
    </div>
  )
}
