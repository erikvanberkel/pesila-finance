import { useEffect, useState } from 'react'
import { ChevronDown, HelpCircle, Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useFilterStore } from '@/stores/filter-store'
import { useCategories } from '@/hooks/use-categories'
import { TransactionType } from '@/types'
import { resolveIcon } from '@/components/categories/category-icon-picker'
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
  const categoryIds = useFilterStore((s) => s.categoryIds)
  const setCategoryIds = useFilterStore((s) => s.setCategoryIds)
  const resetFilters = useFilterStore((s) => s.resetFilters)

  const { categories } = useCategories()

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

  const handleCategoryToggle = (categoryId: string) => {
    if (categoryIds.includes(categoryId)) {
      setCategoryIds(categoryIds.filter((id) => id !== categoryId))
    } else {
      setCategoryIds([...categoryIds, categoryId])
    }
  }

  const hasActiveFilters =
    search !== '' ||
    types.length > 0 ||
    categoryIds.length > 0 ||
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

      {/* Category filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            Category
            {categoryIds.length > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                {categoryIds.length}
              </span>
            )}
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-2" align="start">
          <div className="max-h-64 overflow-y-auto">
            {(() => {
              const allIds = ['__uncategorized__', ...categories.map((c) => c.id)]
              const allSelected = allIds.length > 0 && allIds.every((id) => categoryIds.includes(id))
              const someSelected = categoryIds.length > 0 && !allSelected
              return (
                <>
                  <label className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm font-medium hover:bg-accent">
                    <Checkbox
                      checked={allSelected || (someSelected && 'indeterminate')}
                      onCheckedChange={() => setCategoryIds(allSelected ? [] : allIds)}
                    />
                    <span className="truncate">Toggle all</span>
                  </label>
                  <div className="my-1 border-t" />
                </>
              )
            })()}
            <label className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent">
              <Checkbox
                checked={categoryIds.includes('__uncategorized__')}
                onCheckedChange={() => handleCategoryToggle('__uncategorized__')}
              />
              <HelpCircle className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">Uncategorized</span>
            </label>
            {categories.map((cat) => {
              const Icon = resolveIcon(cat.icon)
              return (
                <label
                  key={cat.id}
                  className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                >
                  <Checkbox
                    checked={categoryIds.includes(cat.id)}
                    onCheckedChange={() => handleCategoryToggle(cat.id)}
                  />
                  <Icon className="size-3.5 shrink-0" style={{ color: cat.color }} />
                  <span className="truncate">{cat.name}</span>
                </label>
              )
            })}
          </div>
        </PopoverContent>
      </Popover>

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
