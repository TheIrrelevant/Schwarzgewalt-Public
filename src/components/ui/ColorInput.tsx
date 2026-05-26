/**
 * @file Color input field with hex value editing
 * @module components/ui/ColorInput
 * @category component
 */

import { useState, useCallback } from 'react'
import { ColorPicker } from './ColorPicker'

interface ColorInputProps {
  label: string
  value: string
  onChange: (hex: string) => void
}

export function ColorInput({ label, value, onChange }: ColorInputProps) {
  const [pickerOpen, setPickerOpen] = useState(false)

  const handleChange = useCallback((hex: string) => {
    onChange(hex)
  }, [onChange])

  return (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={() => setPickerOpen(!pickerOpen)}
        className="w-6 h-6 rounded-full border border-ash/20 shrink-0 cursor-pointer hover:ring-1 hover:ring-ash/30 transition-all"
        style={{ backgroundColor: value }}
      />
      <div className="flex flex-col gap-0 min-w-0">
        <span className="text-[10px] text-ash/50 leading-none">{label}</span>
        <input
          type="text"
          value={value}
          onChange={(e) => {
            const v = e.target.value
            if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v)
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text').trim()
            const hex = text.startsWith('#') ? text : `#${text}`
            if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
              e.preventDefault()
              onChange(hex.toUpperCase())
            }
          }}
          className="bg-transparent text-bone text-xs font-mono w-[72px] outline-none border-b border-ash/10 focus:border-ash/40 transition-colors"
          maxLength={7}
        />
      </div>
      {pickerOpen && (
        <ColorPicker
          value={value}
          onChange={handleChange}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  )
}
