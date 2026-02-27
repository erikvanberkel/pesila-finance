import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db'
import { useFilterStore } from '@/stores/filter-store'
import type { Transaction } from '@/types'

export function useTransactions() {
  const {
    search,
    categoryIds,
    types,
    dateFrom,
    dateTo,
    amountMin,
    amountMax,
    sortField,
    sortDirection,
    page,
    pageSize,
  } = useFilterStore()

  const result = useLiveQuery(
    async () => {
      let collection = db.transactions.orderBy(sortField)

      if (sortDirection === 'desc') {
        collection = collection.reverse()
      }

      const filterFn = (txn: Transaction): boolean => {
        if (search) {
          const lowerSearch = search.toLowerCase()
          const matchesSearch =
            txn.description.toLowerCase().includes(lowerSearch) ||
            txn.merchant.toLowerCase().includes(lowerSearch)
          if (!matchesSearch) return false
        }

        if (categoryIds.length > 0) {
          const includeUncategorized = categoryIds.includes('__uncategorized__')
          const isUncategorized = !txn.categoryId
          if (isUncategorized) {
            if (!includeUncategorized) return false
          } else {
            if (!categoryIds.includes(txn.categoryId)) return false
          }
        }

        if (types.length > 0) {
          if (!types.includes(txn.type)) return false
        }

        if (dateFrom) {
          if (txn.date < dateFrom) return false
        }

        if (dateTo) {
          if (txn.date > dateTo) return false
        }

        if (amountMin !== null) {
          if (txn.amount < amountMin) return false
        }

        if (amountMax !== null) {
          if (txn.amount > amountMax) return false
        }

        return true
      }

      const allFiltered = await collection.filter(filterFn).toArray()
      const total = allFiltered.length
      const items = allFiltered.slice(page * pageSize, (page + 1) * pageSize)

      return { items, total }
    },
    [search, categoryIds, types, dateFrom, dateTo, amountMin, amountMax, sortField, sortDirection, page, pageSize]
  )

  return {
    transactions: result?.items ?? [],
    total: result?.total ?? 0,
    isLoading: result === undefined,
  }
}

export function useTransaction(id: string) {
  return useLiveQuery(() => db.transactions.get(id), [id])
}

export function useTransactionCount() {
  return useLiveQuery(() => db.transactions.count())
}
