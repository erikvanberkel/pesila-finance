import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useFilterStore } from '@/stores/filter-store'
import { TransactionType } from '@/types'
import { cn } from '@/lib/utils'

function TypeToggle({
  label,
  value,
  active,
  onToggle,
}: {
  label: string
  value: TransactionType
  active: boolean
  onToggle: (type: TransactionType) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(value)}
      className={cn(
        'inline-flex items-center justify-center rounded-full border px-3 py-1 text-xs font-medium transition-colors',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-input bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground'
      )}
    >
      {label}
    </button>
  )
}

export function TransactionFilters() {
  const search = useFilterStore((s) => s.search)
  const setSearch = useFilterStore((s) => s.setSearch)
  const types = useFilterStore((s) => s.types)
  const setTypes = useFilterStore((s) => s.setTypes)
  const dateFrom = useFilterStore((s) => s.dateFrom)
  const dateTo = useFilterStore((s) => s.dateTo)
  const setDateRange = useFilterStore((s) => s.setDateRange)
  const amountMin = useFilterStore((s) => s.amountMin)
  const amountMax = useFilterStore((s) => s.amountMax)
  const setAmountRange = useFilterStore((s) => s.setAmountRange)
  const resetFilters = useFilterStore((s) => s.resetFilters)

  const [searchInput, setSearchInput] = useState(search)

  // Sync external search changes into local input
  useEffect(() => {
    setSearchInput(search)
  }, [search])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        setSearch(searchInput)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput, search, setSearch])

  const handleTypeToggle = (type: TransactionType) => {
    if (types.includes(type)) {
      setTypes(types.filter((t) => t !== type))
    } else {
      setTypes([...types, type])
    }
  }

  const hasActiveFilters =
    search !== '' ||
    types.length > 0 ||
    dateFrom !== null ||
    dateTo !== null ||
    amountMin !== null ||
    amountMax !== null

  const toDateInputValue = (date: Date | null): string => {
    if (!date) return ''
    return date.toISOString().split('T')[0]
  }

  const fromDateInputValue = (value: string): Date | null => {
    if (!value) return null
    const d = new Date(value + 'T00:00:00')
    return isNaN(d.getTime()) ? null : d
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      {/* Search */}
      <div className="relative min-w-0 flex-1 sm:max-w-xs">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search transactions..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Type toggles */}
      <div className="flex items-center gap-1.5">
        <TypeToggle
          label="Income"
          value={TransactionType.INCOME}
          active={types.includes(TransactionType.INCOME)}
          onToggle={handleTypeToggle}
        />
        <TypeToggle
          label="Expense"
          value={TransactionType.EXPENSE}
          active={types.includes(TransactionType.EXPENSE)}
          onToggle={handleTypeToggle}
        />
        <TypeToggle
          label="Transfer"
          value={TransactionType.TRANSFER}
          active={types.includes(TransactionType.TRANSFER)}
          onToggle={handleTypeToggle}
        />
      </div>

      {/* Date range */}
      <div className="flex items-center gap-1.5">
        <Input
          type="date"
          value={toDateInputValue(dateFrom)}
          onChange={(e) => setDateRange(fromDateInputValue(e.target.value), dateTo)}
          className="w-full sm:w-[140px]"
          aria-label="Date from"
        />
        <span className="shrink-0 text-xs text-muted-foreground">to</span>
        <Input
          type="date"
          value={toDateInputValue(dateTo)}
          onChange={(e) => setDateRange(dateFrom, fromDateInputValue(e.target.value))}
          className="w-full sm:w-[140px]"
          aria-label="Date to"
        />
      </div>

      {/* Amount range */}
      <div className="flex items-center gap-1.5">
        <Input
          type="number"
          placeholder="Min"
          value={amountMin ?? ''}
          onChange={(e) =>
            setAmountRange(
              e.target.value ? Number(e.target.value) : null,
              amountMax
            )
          }
          className="w-full sm:w-[100px]"
          aria-label="Amount min"
        />
        <span className="shrink-0 text-xs text-muted-foreground">to</span>
        <Input
          type="number"
          placeholder="Max"
          value={amountMax ?? ''}
          onChange={(e) =>
            setAmountRange(
              amountMin,
              e.target.value ? Number(e.target.value) : null
            )
          }
          className="w-full sm:w-[100px]"
          aria-label="Amount max"
        />
      </div>

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={resetFilters}>
          <X className="size-4" />
          Clear Filters
        </Button>
      )}
    </div>
  )
}
