import { useState, useMemo, useCallback, lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { subMonths } from 'date-fns'
import { useUIStore } from '@/stores/ui-store'
import { useFilterStore } from '@/stores/filter-store'
import { useDashboardStats } from '@/hooks/use-dashboard-stats'
import { useChartData } from '@/hooks/use-chart-data'
import { useCategories } from '@/hooks/use-categories'
import { type Granularity, generatePeriodBuckets } from '@/lib/date-utils'
import type { Category } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ChartDateRangePicker } from '@/components/charts/chart-date-range-picker'
import { ChartGranularityToggle } from '@/components/charts/chart-granularity-toggle'
import { StatsGrid } from '@/components/dashboard/stats-grid'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'
import { TopCategoriesList } from '@/components/dashboard/top-categories-list'

const SpendingOverTimeChart = lazy(() =>
  import('@/components/charts/spending-over-time-chart').then((m) => ({
    default: m.SpendingOverTimeChart,
  })),
)
const CategoryPieChart = lazy(() =>
  import('@/components/charts/category-pie-chart').then((m) => ({
    default: m.CategoryPieChart,
  })),
)
const CategoryTrendChart = lazy(() =>
  import('@/components/charts/category-trend-chart').then((m) => ({
    default: m.CategoryTrendChart,
  })),
)
const IncomeVsExpenseChart = lazy(() =>
  import('@/components/charts/income-vs-expense-chart').then((m) => ({
    default: m.IncomeVsExpenseChart,
  })),
)

function ChartSkeleton() {
  return <Skeleton className="h-[350px] w-full rounded-md" />
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { dateRange, setDateRange } = useUIStore()
  const [granularity, setGranularity] = useState<Granularity>('monthly')

  // Default to last 3 months when no date range is set
  const effectiveFrom = useMemo(
    () => dateRange.from ?? subMonths(new Date(), 3),
    [dateRange.from],
  )
  const effectiveTo = useMemo(
    () => dateRange.to ?? new Date(),
    [dateRange.to],
  )

  const { stats, topCategories, recentTransactions, isLoading: statsLoading } =
    useDashboardStats(effectiveFrom, effectiveTo)

  const {
    spendingOverTime,
    categoryBreakdown,
    categoryTrends,
    incomeVsExpense,
  } = useChartData(effectiveFrom, effectiveTo, granularity)

  const { categories } = useCategories()

  // Build category lookup map for RecentTransactions
  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>()
    if (categories) {
      for (const cat of categories) {
        map.set(cat.id, cat)
      }
    }
    return map
  }, [categories])

  // Drill-down handlers
  const handlePeriodDrillDown = useCallback(
    (periodKey: string) => {
      const buckets = generatePeriodBuckets(effectiveFrom, effectiveTo, granularity)
      const bucket = buckets.find((b) => b.key === periodKey)
      if (!bucket) return

      useFilterStore.getState().resetFilters()
      useFilterStore.getState().setDateRange(bucket.start, bucket.end)
      navigate('/transactions')
    },
    [effectiveFrom, effectiveTo, granularity, navigate],
  )

  const handleCategoryDrillDown = useCallback(
    (categoryId: string) => {
      if (categoryId === 'other') return
      useFilterStore.getState().resetFilters()
      useFilterStore.getState().setCategoryIds([categoryId])
      useFilterStore.getState().setDateRange(effectiveFrom, effectiveTo)
      navigate('/transactions')
    },
    [effectiveFrom, effectiveTo, navigate],
  )

  function handleDateRangeChange(from: Date | null, to: Date | null) {
    setDateRange({ from, to })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">Financial overview</p>
        </div>
        <div className="flex items-center gap-2">
          <ChartDateRangePicker
            from={effectiveFrom}
            to={effectiveTo}
            onChange={handleDateRangeChange}
          />
          <ChartGranularityToggle
            value={granularity}
            onChange={setGranularity}
          />
        </div>
      </div>

      {/* Stats grid */}
      <StatsGrid stats={stats} isLoading={statsLoading} />

      {/* Spending over time */}
      <Card>
        <CardHeader>
          <CardTitle>Spending Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<ChartSkeleton />}>
            <SpendingOverTimeChart
              data={spendingOverTime}
              onBarClick={handlePeriodDrillDown}
            />
          </Suspense>
        </CardContent>
      </Card>

      {/* Category breakdown + Income vs Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<ChartSkeleton />}>
              <CategoryPieChart
                data={categoryBreakdown}
                onSliceClick={handleCategoryDrillDown}
              />
            </Suspense>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Income vs Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<ChartSkeleton />}>
              <IncomeVsExpenseChart
                data={incomeVsExpense}
                onBarClick={handlePeriodDrillDown}
              />
            </Suspense>
          </CardContent>
        </Card>
      </div>

      {/* Category trends */}
      <Card>
        <CardHeader>
          <CardTitle>Category Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<ChartSkeleton />}>
            <CategoryTrendChart
              data={categoryTrends.data}
              categories={categoryTrends.categories}
            />
          </Suspense>
        </CardContent>
      </Card>

      {/* Recent transactions + Top categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentTransactions
          transactions={recentTransactions}
          categories={categoryMap}
          isLoading={statsLoading}
        />
        <TopCategoriesList
          categories={topCategories}
          isLoading={statsLoading}
          onCategoryClick={handleCategoryDrillDown}
        />
      </div>
    </div>
  )
}
