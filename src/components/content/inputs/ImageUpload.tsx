/**
 * @file Image upload input — file picker → base64 data URL stored in slot value
 * @module components/content/inputs/image-upload
 * @category component
 */

import { useRef, useState } from 'react'

interface ImageUploadProps {
  readonly label: string
  readonly value: string
  readonly onChange: (value: string) => void
}

const SOFT_WARN_BYTES = 5_242_880 // 5 MB — warn but allow
const HARD_LIMIT_BYTES = 16_777_216 // 16 MB — bridge message ceiling

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error ?? new Error('FileReader failed'))
    reader.onload = () => {
      const result = reader.result
      if (typeof result === 'string') resolve(result)
      else reject(new Error('FileReader returned non-string result'))
    }
    reader.readAsDataURL(file)
  })
}

export function ImageUpload({ label, value, onChange }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const hasImage = value.startsWith('data:image/')

  const handlePick = () => inputRef.current?.click()

  const handleFile = async (file: File | null) => {
    if (!file) return
    setError(null)
    if (file.size > HARD_LIMIT_BYTES) {
      setError(`Image too large (${(file.size / 1_048_576).toFixed(1)} MB) — bridge limit ${HARD_LIMIT_BYTES / 1_048_576} MB`)
      return
    }
    if (file.size > SOFT_WARN_BYTES) {
      setError(`Large image (${(file.size / 1_048_576).toFixed(1)} MB) — apply may take longer`)
      // do not return — soft warning, still upload
    }
    try {
      const dataUrl = await readFileAsDataUrl(file)
      onChange(dataUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read file')
    }
  }

  const handleClear = () => {
    onChange('')
    setError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs uppercase tracking-wide text-ash/50">{label}</span>
      <div className="flex items-center gap-2">
        {hasImage && (
          <div className="w-12 h-12 rounded-default border border-ash/20 overflow-hidden bg-obsidian shrink-0">
            <img src={value} alt={label} className="w-full h-full object-cover" />
          </div>
        )}
        <button
          type="button"
          onClick={handlePick}
          className="px-3 py-2 rounded-default text-xs uppercase tracking-wide border border-ash/20 text-bone hover:border-ash/40 transition-colors"
        >
          {hasImage ? 'Replace image' : 'Upload image'}
        </button>
        {hasImage && (
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-2 rounded-default text-xs uppercase tracking-wide text-ash/50 hover:text-ash/80 transition-colors"
          >
            Clear
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />
      </div>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
}
