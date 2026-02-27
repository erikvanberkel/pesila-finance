import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db } from '@/db'
import type { Transaction, Category } from '@/types'
import { TransactionType } from '@/types'
import { getPreviousPeriod } from '@/lib/date-utils'
import { useUIStore } from '@/stores/ui-store'

export interface DashboardStats {
  totalIncome: number
  totalExpenses: number
  netSavings: number
  savingsRate: number
  incomeChange: number
  expenseChange: number
  savingsChange: number
  savingsRateChange: number
  transactionCount: number
}

export interface TopCategory {
  categoryId: string
  categoryName: string
  categoryColor: string
  categoryIcon: string
  total: number
  percentage: number
  transactionCount: number
}

function computePeriodTotals(transactions: Transaction[]) {
  let totalIncome = 0
  let totalExpenses = 0

  for (const txn of transactions) {
    if (txn.type === TransactionType.INCOME) {
      totalIncome += Math.abs(txn.amount)
    } else if (txn.type === TransactionType.EXPENSE) {
      totalExpenses += Math.abs(txn.amount)
    }
  }

  const netSavings = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0

  return { totalIncome, totalExpenses, netSavings, savingsRate }
}

function percentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}

export function useDashboardStats(from: Date | null, to: Date | null) {
  const activeAccountId = useUIStore((s) => s.activeAccountId)

  const prevPeriod = useMemo(
    () => (from && to ? getPreviousPeriod(from, to) : null),
    [from?.getTime(), to?.getTime()],
  )

  const result = useLiveQuery(
    async () => {
      if (!activeAccountId) return null

      const accountFilter = (t: Transaction) => t.accountId === activeAccountId

      // Current period transactions
      let currentTxns: Transaction[]
      if (from && to) {
        currentTxns = await db.transactions
          .where('date')
          .between(from, to, true, true)
          .filter(accountFilter)
          .toArray()
      } else {
        currentTxns = await db.transactions
          .where('accountId')
          .equals(activeAccountId)
          .toArray()
      }

      // Previous period transactions
      let prevTxns: Transaction[] = []
      if (prevPeriod) {
        prevTxns = await db.transactions
          .where('date')
          .between(prevPeriod.from, prevPeriod.to, true, true)
          .filter(accountFilter)
          .toArray()
      }

      // Compute stats
      const current = computePeriodTotals(currentTxns)
      const previous = computePeriodTotals(prevTxns)

      const stats: DashboardStats = {
        ...current,
        incomeChange: percentChange(current.totalIncome, previous.totalIncome),
        expenseChange: percentChange(current.totalExpenses, previous.totalExpenses),
        savingsChange: percentChange(
          Math.max(current.netSavings, 0),
          Math.max(previous.netSavings, 0),
        ),
        savingsRateChange: current.savingsRate - previous.savingsRate,
        transactionCount: currentTxns.length,
      }

      // Top categories (expenses only)
      const categories = await db.categories.where('accountId').equals(activeAccountId).toArray()
      const categoryMap = new Map<string, Category>()
      for (const cat of categories) {
        categoryMap.set(cat.id, cat)
      }

      const categoryTotals = new Map<string, { total: number; count: number }>()
      for (const txn of currentTxns) {
        if (txn.type !== TransactionType.EXPENSE || !txn.categoryId) continue
        const existing = categoryTotals.get(txn.categoryId) ?? { total: 0, count: 0 }
        existing.total += Math.abs(txn.amount)
        existing.count += 1
        categoryTotals.set(txn.categoryId, existing)
      }

      const topCategories: TopCategory[] = Array.from(categoryTotals.entries())
        .map(([catId, data]) => {
          const cat = categoryMap.get(catId)
          return {
            categoryId: catId,
            categoryName: cat?.name ?? 'Unknown',
            categoryColor: cat?.color ?? '#9ca3af',
            categoryIcon: cat?.icon ?? 'help-circle',
            total: data.total,
            percentage:
              current.totalExpenses > 0
                ? (data.total / current.totalExpenses) * 100
                : 0,
            transactionCount: data.count,
          }
        })
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)

      // Recent transactions
      const recentTransactions = await db.transactions
        .where('accountId')
        .equals(activeAccountId)
        .reverse()
        .sortBy('date')
        .then((txns) => txns.slice(0, 10))

      return { stats, topCategories, recentTransactions }
    },
    [from?.getTime(), to?.getTime(), prevPeriod?.from.getTime(), prevPeriod?.to.getTime(), activeAccountId],
  )

  return {
    stats: result?.stats ?? null,
    topCategories: result?.topCategories ?? [],
    recentTransactions: result?.recentTransactions ?? [],
    isLoading: result === undefined,
  }
}
