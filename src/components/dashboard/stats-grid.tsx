import type { DashboardStats } from '@/hooks/use-dashboard-stats'
import { formatCurrency } from '@/lib/utils'
import { StatsCard } from '@/components/dashboard/stats-card'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { TrendingUp, TrendingDown, PiggyBank, Percent } from 'lucide-react'

interface StatsGridProps {
  stats: DashboardStats | null
  isLoading: boolean
}

function StatsCardSkeleton() {
  return (
    <Card>
      <CardContent className="pt-0">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="mt-3">
          <Skeleton className="h-8 w-32" />
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-3 w-24" />
        </div>
      </CardContent>
    </Card>
  )
}

export function StatsGrid({ stats, isLoading }: StatsGridProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCardSkeleton />
        <StatsCardSkeleton />
        <StatsCardSkeleton />
        <StatsCardSkeleton />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title="Total Income"
        icon={TrendingUp}
        value={formatCurrency(stats.totalIncome)}
        change={stats.incomeChange}
      />
      <StatsCard
        title="Total Expenses"
        icon={TrendingDown}
        value={formatCurrency(stats.totalExpenses)}
        change={stats.expenseChange}
        inverseChange
      />
      <StatsCard
        title="Net Savings"
        icon={PiggyBank}
        value={formatCurrency(stats.netSavings)}
        change={stats.savingsChange}
      />
      <StatsCard
        title="Savings Rate"
        icon={Percent}
        value={`${stats.savingsRate.toFixed(1)}%`}
        change={stats.savingsRateChange}
      />
    </div>
  )
}
