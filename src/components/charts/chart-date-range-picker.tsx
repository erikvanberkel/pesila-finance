import { useState, useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays } from 'lucide-react'
import { format } from 'date-fns'
import { db } from '@/db'
import { useUIStore } from '@/stores/ui-store'
import { getDateRangePresets } from '@/lib/date-utils'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover'
import { Input } from '@/components/ui/input'

interface ChartDateRangePickerProps {
  from: Date | null
  to: Date | null
  onChange: (from: Date | null, to: Date | null) => void
}

export function ChartDateRangePicker({
  from,
  to,
  onChange,
}: ChartDateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const activeAccountId = useUIStore((s) => s.activeAccountId)
  const firstTransactionDate = useLiveQuery(
    () => {
      if (!activeAccountId) return Promise.resolve(null)
      return db.transactions
        .where('accountId')
        .equals(activeAccountId)
        .sortBy('date')
        .then((txns) => txns[0]?.date ?? null)
    },
    [activeAccountId],
  )
  const presets = useMemo(() => getDateRangePresets(firstTransactionDate), [firstTransactionDate])

  const activePreset = useMemo(() => {
    if (!from || !to) return null
    return presets.find((p) => {
      const range = p.getRange()
      return (
        range.from.getTime() === from.getTime() &&
        range.to.getTime() === to.getTime()
      )
    })
  }, [from, to, presets])

  const triggerLabel = useMemo(() => {
    if (activePreset) return activePreset.label
    if (from && to) {
      return `${format(from, 'MMM d, yyyy')} - ${format(to, 'MMM d, yyyy')}`
    }
    return 'Select date range'
  }, [activePreset, from, to])

  function handlePresetClick(preset: (typeof presets)[0]) {
    const range = preset.getRange()
    onChange(range.from, range.to)
    setOpen(false)
  }

  function handleCustomFromChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value
    if (!value) {
      onChange(null, to)
      return
    }
    const date = new Date(value + 'T00:00:00')
    if (!isNaN(date.getTime())) {
      onChange(date, to)
    }
  }

  function handleCustomToChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value
    if (!value) {
      onChange(from, null)
      return
    }
    const date = new Date(value + 'T23:59:59')
    if (!isNaN(date.getTime())) {
      onChange(from, date)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <CalendarDays className="size-4" />
          <span>{triggerLabel}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-0">
        <div className="space-y-1 p-2">
          {presets.map((preset) => (
            <Button
              key={preset.value}
              variant={activePreset?.value === preset.value ? 'default' : 'ghost'}
              size="sm"
              className="w-full justify-start text-sm"
              onClick={() => handlePresetClick(preset)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <div className="border-t p-3 space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Custom Range</p>
          <div className="flex items-center gap-2">
            <Input
              type="date"
              className="h-8 text-xs"
              value={from ? format(from, 'yyyy-MM-dd') : ''}
              onChange={handleCustomFromChange}
            />
            <span className="text-xs text-muted-foreground shrink-0">to</span>
            <Input
              type="date"
              className="h-8 text-xs"
              value={to ? format(to, 'yyyy-MM-dd') : ''}
              onChange={handleCustomToChange}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
