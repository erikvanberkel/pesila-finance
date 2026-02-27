import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TransactionType } from '@/types'

export type SortField = 'date' | 'amount' | 'description'
export type SortDirection = 'asc' | 'desc'

interface FilterState {
  search: string
  categoryIds: string[]
  types: TransactionType[]
  dateFrom: Date | null
  dateTo: Date | null
  amountMin: number | null
  amountMax: number | null
  accountIds: string[]

  sortField: SortField
  sortDirection: SortDirection

  setSearch: (search: string) => void
  setCategoryIds: (ids: string[]) => void
  setTypes: (types: TransactionType[]) => void
  setDateRange: (from: Date | null, to: Date | null) => void
  setAmountRange: (min: number | null, max: number | null) => void
  setAccountIds: (ids: string[]) => void
  setSort: (field: SortField, direction: SortDirection) => void
  resetFilters: () => void
}

const filterDefaults = {
  search: '',
  categoryIds: [] as string[],
  types: [] as TransactionType[],
  dateFrom: null as Date | null,
  dateTo: null as Date | null,
  amountMin: null as number | null,
  amountMax: null as number | null,
  accountIds: [] as string[],
  sortField: 'date' as SortField,
  sortDirection: 'desc' as SortDirection,
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      ...filterDefaults,

      setSearch: (search) => set({ search }),
      setCategoryIds: (categoryIds) => set({ categoryIds }),
      setTypes: (types) => set({ types }),
      setDateRange: (dateFrom, dateTo) => set({ dateFrom, dateTo }),
      setAmountRange: (amountMin, amountMax) => set({ amountMin, amountMax }),
      setAccountIds: (accountIds) => set({ accountIds }),
      setSort: (sortField, sortDirection) => set({ sortField, sortDirection }),
      resetFilters: () => set({ ...filterDefaults }),
    }),
    {
      name: 'pesila-filters',
      partialize: (state) => ({
        search: state.search,
        categoryIds: state.categoryIds,
        types: state.types,
        dateFrom: state.dateFrom,
        dateTo: state.dateTo,
        amountMin: state.amountMin,
        amountMax: state.amountMax,
        accountIds: state.accountIds,
        sortField: state.sortField,
        sortDirection: state.sortDirection,
      }),
    }
  )
)
