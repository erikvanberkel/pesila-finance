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

  page: number
  pageSize: number

  setSearch: (search: string) => void
  setCategoryIds: (ids: string[]) => void
  setTypes: (types: TransactionType[]) => void
  setDateRange: (from: Date | null, to: Date | null) => void
  setAmountRange: (min: number | null, max: number | null) => void
  setAccountIds: (ids: string[]) => void
  setSort: (field: SortField, direction: SortDirection) => void
  setPage: (page: number) => void
  setPageSize: (size: number) => void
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
  page: 0,
  pageSize: 25,
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      ...filterDefaults,

      setSearch: (search) => set({ search, page: 0 }),
      setCategoryIds: (categoryIds) => set({ categoryIds, page: 0 }),
      setTypes: (types) => set({ types, page: 0 }),
      setDateRange: (dateFrom, dateTo) => set({ dateFrom, dateTo, page: 0 }),
      setAmountRange: (amountMin, amountMax) => set({ amountMin, amountMax, page: 0 }),
      setAccountIds: (accountIds) => set({ accountIds, page: 0 }),
      setSort: (sortField, sortDirection) => set({ sortField, sortDirection, page: 0 }),
      setPage: (page) => set({ page }),
      setPageSize: (pageSize) => set({ pageSize, page: 0 }),
      resetFilters: () =>
        set((state) => ({
          ...filterDefaults,
          pageSize: state.pageSize,
        })),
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
        pageSize: state.pageSize,
      }),
    }
  )
)
