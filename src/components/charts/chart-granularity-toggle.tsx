import { type Granularity } from '@/lib/date-utils'
import { Button } from '@/components/ui/button'

interface ChartGranularityToggleProps {
  value: Granularity
  onChange: (granularity: Granularity) => void
}

const options: { label: string; value: Granularity }[] = [
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
]

export function ChartGranularityToggle({
  value,
  onChange,
}: ChartGranularityToggleProps) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-md border p-0.5">
      {options.map((option) => (
        <Button
          key={option.value}
          variant={value === option.value ? 'default' : 'outline'}
          className="h-8 px-3 text-xs border-0 shadow-none"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
