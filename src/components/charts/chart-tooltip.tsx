import { formatCurrency } from '@/lib/utils'

interface ChartTooltipProps {
  active?: boolean
  payload?: Array<{ name: string; value: number; color: string }>
  label?: string
  formatter?: (value: number) => string
}

export function ChartTooltip({
  active,
  payload,
  label,
  formatter = formatCurrency,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-popover text-popover-foreground border rounded-lg shadow-md p-3">
      {label && (
        <p className="text-sm font-medium mb-1.5">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-muted-foreground">{entry.name}:</span>
            <span className="font-medium ml-auto">{formatter(entry.value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
