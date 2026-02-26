import { useMemo } from 'react'
import { parse, isValid, format } from 'date-fns'
import { CheckCircle, XCircle } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { useImportStore } from '@/stores/import-store'
import { DATE_FORMAT_OPTIONS } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface DateFormatSelectorProps {
  sampleDates: string[]
}

interface ParsedPreview {
  raw: string
  parsed: Date | null
  formatted: string
  valid: boolean
}

export function DateFormatSelector({ sampleDates }: DateFormatSelectorProps) {
  const dateFormat = useImportStore((s) => s.dateFormat)
  const setDateFormat = useImportStore((s) => s.setDateFormat)

  const previews = useMemo<ParsedPreview[]>(() => {
    return sampleDates.map((raw) => {
      const trimmed = raw.trim()
      if (!trimmed) {
        return { raw, parsed: null, formatted: '', valid: false }
      }

      try {
        const parsed = parse(trimmed, dateFormat, new Date())
        const valid = isValid(parsed)
        return {
          raw: trimmed,
          parsed: valid ? parsed : null,
          formatted: valid ? format(parsed, 'MMM d, yyyy') : '',
          valid,
        }
      } catch {
        return { raw: trimmed, parsed: null, formatted: '', valid: false }
      }
    })
  }, [sampleDates, dateFormat])

  const validCount = previews.filter((p) => p.valid).length

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label>Date Format</Label>
        <Select value={dateFormat} onValueChange={setDateFormat}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select date format" />
          </SelectTrigger>
          <SelectContent>
            {DATE_FORMAT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {sampleDates.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">
            Preview ({validCount}/{previews.length} valid)
          </p>
          <div className="rounded-md border p-2 space-y-1">
            {previews.map((p, i) => (
              <div
                key={i}
                className={cn(
                  'flex items-center gap-2 rounded px-2 py-1 text-xs',
                  p.valid ? 'text-foreground' : 'text-destructive'
                )}
              >
                {p.valid ? (
                  <CheckCircle className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 shrink-0 text-destructive" />
                )}
                <span className="text-muted-foreground">{p.raw}</span>
                {p.valid && (
                  <>
                    <span className="text-muted-foreground">→</span>
                    <span className="font-medium">{p.formatted}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
