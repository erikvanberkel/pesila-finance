import type { Transaction, Category } from '@/types'
import { TransactionType } from '@/types'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import { CategoryBadge } from '@/components/categories/category-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface RecentTransactionsProps {
  transactions: Transaction[]
  categories: Map<string, Category>
  isLoading: boolean
}

function TransactionRowSkeleton() {
  return (
    <div className="flex items-center gap-4 py-3">
      <Skeleton className="h-4 w-12 shrink-0" />
      <Skeleton className="h-4 w-40 flex-1" />
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-4 w-20 shrink-0" />
    </div>
  )
}

export function RecentTransactions({
  transactions,
  categories,
  isLoading,
}: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-0">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={cn(i < 4 && 'border-b')}
              >
                <TransactionRowSkeleton />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-8">
            No transactions yet
          </p>
        ) : (
          <div>
            {transactions.map((txn, index) => {
              const category = txn.categoryId
                ? categories.get(txn.categoryId) ?? null
                : null
              const isIncome = txn.type === TransactionType.INCOME

              return (
                <div
                  key={txn.id}
                  className={cn(
                    'flex items-center gap-4 py-3 hover:bg-muted/50 rounded-lg transition-colors',
                    index < transactions.length - 1 && 'border-b',
                  )}
                >
                  <span className="text-sm text-muted-foreground shrink-0 w-14">
                    {formatDate(txn.date, 'MMM d')}
                  </span>

                  <span className="text-sm flex-1 min-w-0 line-clamp-1">
                    {txn.description}
                  </span>

                  <CategoryBadge category={category} className="shrink-0" />

                  <span
                    className={cn(
                      'text-sm font-medium tabular-nums shrink-0',
                      isIncome && 'text-emerald-600 dark:text-emerald-400',
                    )}
                  >
                    {isIncome ? '+' : ''}{formatCurrency(Math.abs(txn.amount))}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
