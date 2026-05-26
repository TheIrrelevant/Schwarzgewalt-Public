/**
 * @file Text input for Content phase slot forms
 * @module components/content/inputs/text-input
 * @category component
 */

interface TextInputProps {
  readonly label: string
  readonly value: string
  readonly placeholder?: string
  readonly onChange: (value: string) => void
}

export function TextInput({ label, value, placeholder, onChange }: TextInputProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs uppercase tracking-wide text-ash/50">{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 rounded-default text-sm bg-obsidian text-bone border border-ash/20 placeholder:text-ash/30 focus:border-ash/60 focus:outline-none transition-colors"
      />
    </label>
  )
}
