import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const PRESET_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#10b981',
  '#6b7280',
  '#f59e0b',
  '#06b6d4',
  '#6366f1',
  '#d946ef',
  '#f43f5e',
  '#9ca3af',
  // extras
  '#0ea5e9',
  '#84cc16',
  '#a855f7',
  '#fb923c',
]

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/

interface CategoryColorPickerProps {
  value: string
  onChange: (color: string) => void
}

export function CategoryColorPicker({ value, onChange }: CategoryColorPickerProps) {
  const [open, setOpen] = useState(false)
  const [customHex, setCustomHex] = useState('')

  const handleCustomSubmit = () => {
    const hex = customHex.startsWith('#') ? customHex : `#${customHex}`
    if (HEX_REGEX.test(hex)) {
      onChange(hex.toLowerCase())
      setCustomHex('')
      setOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="default" className="w-full justify-start gap-2">
          <span
            className="size-4 shrink-0 rounded-full border"
            style={{ backgroundColor: value }}
          />
          <span className="text-sm">{value}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="start">
        <div className="grid grid-cols-5 gap-2">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              title={color}
              onClick={() => {
                onChange(color)
                setOpen(false)
              }}
              className={cn(
                'flex size-8 items-center justify-center rounded-full border-2 transition-transform hover:scale-110',
                value === color ? 'border-foreground' : 'border-transparent',
              )}
              style={{ backgroundColor: color }}
            >
              {value === color && <Check className="size-3.5 text-white" />}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-sm text-muted-foreground">#</span>
          <Input
            value={customHex.replace(/^#/, '')}
            onChange={(e) => setCustomHex(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleCustomSubmit()
              }
            }}
            placeholder="1a2b3c"
            className="h-8 font-mono text-sm"
            maxLength={6}
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleCustomSubmit}
          >
            Set
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
