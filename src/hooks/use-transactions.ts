import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db'
import { useFilterStore } from '@/stores/filter-store'
import { useUIStore } from '@/stores/ui-store'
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
  } = useFilterStore()
  const activeAccountId = useUIStore((s) => s.activeAccountId)

  const result = useLiveQuery(
    async () => {
      if (!activeAccountId) return { items: [], total: 0 }

      let collection = db.transactions.orderBy(sortField)

      if (sortDirection === 'desc') {
        collection = collection.reverse()
      }

      const filterFn = (txn: Transaction): boolean => {
        if (txn.accountId !== activeAccountId) return false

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
            if (!categoryIds.includes(txn.categoryId!)) return false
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

      const items = await collection.filter(filterFn).toArray()

      return { items, total: items.length }
    },
    [search, categoryIds, types, dateFrom, dateTo, amountMin, amountMax, sortField, sortDirection, activeAccountId]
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
