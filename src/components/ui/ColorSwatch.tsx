/**
 * @file Color swatch preview component
 * @module components/ui/ColorSwatch
 * @category component
 */

interface ColorSwatchProps {
  hex: string
  size?: number
  label?: string
  onClick?: () => void
}

export function ColorSwatch({ hex, size = 24, label, onClick }: ColorSwatchProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label ?? hex}
      className="flex items-center gap-2 group"
      disabled={!onClick}
    >
      <span
        className="rounded-full border border-ash/20 shrink-0"
        style={{ backgroundColor: hex, width: size, height: size }}
      />
      {label && (
        <span className="text-xs text-ash/60 group-hover:text-bone transition-colors">
          {label}
        </span>
      )}
    </button>
  )
}
