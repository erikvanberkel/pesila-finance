import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db } from '@/db'
import type { Category } from '@/types'
import { TransactionType } from '@/types'
import {
  type Granularity,
  getDatePeriodKey,
  generatePeriodBuckets,
} from '@/lib/date-utils'
import { useUIStore } from '@/stores/ui-store'

export interface SpendingOverTimePoint {
  period: string
  label: string
  expenses: number
  income: number
  net: number
}

export interface CategoryPieSlice {
  categoryId: string
  name: string
  color: string
  value: number
  percentage: number
}

export interface CategoryTrendPoint {
  period: string
  label: string
  [categoryKey: string]: number | string
}

export interface CategoryTrendMeta {
  key: string
  name: string
  color: string
}

export interface IncomeVsExpensePoint {
  period: string
  label: string
  income: number
  expenses: number
  netSavings: number
}

export function useChartData(
  from: Date | null,
  to: Date | null,
  granularity: Granularity,
) {
  const activeAccountId = useUIStore((s) => s.activeAccountId)

  const transactions = useLiveQuery(
    async () => {
      if (!activeAccountId) return []
      if (from && to) {
        return db.transactions
          .where('date')
          .between(from, to, true, true)
          .filter((t) => t.accountId === activeAccountId)
          .toArray()
      }
      return db.transactions.where('accountId').equals(activeAccountId).toArray()
    },
    [from?.getTime(), to?.getTime(), activeAccountId],
  )

  const categories = useLiveQuery(
    () => {
      if (!activeAccountId) return Promise.resolve([])
      return db.categories.where('accountId').equals(activeAccountId).toArray()
    },
    [activeAccountId],
  )

  const chartData = useMemo(() => {
    if (!transactions || !categories || !from || !to) return null

    const categoryMap = new Map<string, Category>()
    for (const cat of categories) {
      categoryMap.set(cat.id, cat)
    }

    const buckets = generatePeriodBuckets(from, to, granularity)

    // Group transactions by period
    const periodGroups = new Map<
      string,
      { income: number; expenses: number; byCat: Map<string, number> }
    >()

    for (const bucket of buckets) {
      periodGroups.set(bucket.key, { income: 0, expenses: 0, byCat: new Map() })
    }

    for (const txn of transactions) {
      const key = getDatePeriodKey(txn.date, granularity)
      const group = periodGroups.get(key)
      if (!group) continue

      const absAmount = Math.abs(txn.amount)
      if (txn.type === TransactionType.INCOME) {
        group.income += absAmount
      } else if (txn.type === TransactionType.EXPENSE) {
        group.expenses += absAmount
        if (txn.categoryId) {
          group.byCat.set(
            txn.categoryId,
            (group.byCat.get(txn.categoryId) ?? 0) + absAmount,
          )
        }
      }
    }

    // Spending over time
    const spendingOverTime: SpendingOverTimePoint[] = buckets.map((b) => {
      const g = periodGroups.get(b.key)!
      return {
        period: b.key,
        label: b.label,
        expenses: Math.round(g.expenses * 100) / 100,
        income: Math.round(g.income * 100) / 100,
        net: Math.round((g.income - g.expenses) * 100) / 100,
      }
    })

    // Category breakdown (pie chart)
    const catTotals = new Map<string, number>()
    for (const txn of transactions) {
      if (txn.type !== TransactionType.EXPENSE || !txn.categoryId) continue
      catTotals.set(
        txn.categoryId,
        (catTotals.get(txn.categoryId) ?? 0) + Math.abs(txn.amount),
      )
    }

    const totalExpenses = Array.from(catTotals.values()).reduce((a, b) => a + b, 0)
    const sortedCats = Array.from(catTotals.entries())
      .map(([id, val]) => ({ id, val }))
      .sort((a, b) => b.val - a.val)

    const topN = 7
    const topSlices = sortedCats.slice(0, topN)
    const otherTotal = sortedCats.slice(topN).reduce((sum, c) => sum + c.val, 0)

    const categoryBreakdown: CategoryPieSlice[] = topSlices.map(({ id, val }) => {
      const cat = categoryMap.get(id)
      return {
        categoryId: id,
        name: cat?.name ?? 'Unknown',
        color: cat?.color ?? '#9ca3af',
        value: Math.round(val * 100) / 100,
        percentage: totalExpenses > 0 ? (val / totalExpenses) * 100 : 0,
      }
    })

    if (otherTotal > 0) {
      categoryBreakdown.push({
        categoryId: 'other',
        name: 'Other',
        color: '#9ca3af',
        value: Math.round(otherTotal * 100) / 100,
        percentage: totalExpenses > 0 ? (otherTotal / totalExpenses) * 100 : 0,
      })
    }

    // Category trends (top 5 + Other)
    const trendTopN = 5
    const trendTopIds = sortedCats.slice(0, trendTopN).map((c) => c.id)
    const trendTopSet = new Set(trendTopIds)

    const trendCategories: CategoryTrendMeta[] = trendTopIds.map((id) => {
      const cat = categoryMap.get(id)
      return {
        key: id,
        name: cat?.name ?? 'Unknown',
        color: cat?.color ?? '#9ca3af',
      }
    })
    if (sortedCats.length > trendTopN) {
      trendCategories.push({ key: 'other', name: 'Other', color: '#9ca3af' })
    }

    const categoryTrendsData: CategoryTrendPoint[] = buckets.map((b) => {
      const g = periodGroups.get(b.key)!
      const point: CategoryTrendPoint = { period: b.key, label: b.label }

      for (const id of trendTopIds) {
        point[id] = Math.round((g.byCat.get(id) ?? 0) * 100) / 100
      }

      if (sortedCats.length > trendTopN) {
        let otherSum = 0
        for (const [catId, amt] of g.byCat) {
          if (!trendTopSet.has(catId)) otherSum += amt
        }
        point['other'] = Math.round(otherSum * 100) / 100
      }

      return point
    })

    // Income vs Expense
    const incomeVsExpense: IncomeVsExpensePoint[] = buckets.map((b) => {
      const g = periodGroups.get(b.key)!
      return {
        period: b.key,
        label: b.label,
        income: Math.round(g.income * 100) / 100,
        expenses: Math.round(g.expenses * 100) / 100,
        netSavings: Math.round((g.income - g.expenses) * 100) / 100,
      }
    })

    return {
      spendingOverTime,
      categoryBreakdown,
      categoryTrends: { data: categoryTrendsData, categories: trendCategories },
      incomeVsExpense,
    }
  }, [transactions, categories, from?.getTime(), to?.getTime(), granularity])

  return {
    spendingOverTime: chartData?.spendingOverTime ?? [],
    categoryBreakdown: chartData?.categoryBreakdown ?? [],
    categoryTrends: chartData?.categoryTrends ?? { data: [], categories: [] },
    incomeVsExpense: chartData?.incomeVsExpense ?? [],
    isLoading: transactions === undefined || categories === undefined,
  }
}
