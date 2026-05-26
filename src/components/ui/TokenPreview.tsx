/**
 * @file Token preview component displaying name and value
 * @module components/ui/TokenPreview
 * @category component
 */

interface TokenPreviewProps {
  name: string
  value: string
  type: 'color' | 'number' | 'string'
}

export function TokenPreview({ name, value, type }: TokenPreviewProps) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-ash/5 last:border-0">
      <span className="text-xs font-mono text-ash/60">{name}</span>
      <div className="flex items-center gap-2">
        {type === 'color' && (
          <span
            className="w-4 h-4 rounded-full border border-ash/20"
            style={{ backgroundColor: value }}
          />
        )}
        <span className="text-xs text-bone font-mono">{value}</span>
      </div>
    </div>
  )
}
