import type { TopCategory } from '@/hooks/use-dashboard-stats'
import { cn, formatCurrency } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface TopCategoriesListProps {
  categories: TopCategory[]
  isLoading: boolean
  onCategoryClick?: (categoryId: string) => void
}

function CategoryRowSkeleton() {
  return (
    <div className="space-y-2 py-3">
      <div className="flex items-center gap-3">
        <Skeleton className="h-3 w-3 rounded-full" />
        <Skeleton className="h-4 w-28 flex-1" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-10" />
      </div>
      <Skeleton className="h-2 w-full rounded-full" />
    </div>
  )
}

export function TopCategoriesList({
  categories,
  isLoading,
  onCategoryClick,
}: TopCategoriesListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Spending Categories</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-0">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={cn(i < 4 && 'border-b')}
              >
                <CategoryRowSkeleton />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-8">
            No categories yet
          </p>
        ) : (
          <div>
            {categories.map((cat, index) => (
              <div
                key={cat.categoryId}
                className={cn(
                  'py-3 cursor-pointer hover:bg-muted/50 rounded-lg transition-colors',
                  index < categories.length - 1 && 'border-b',
                )}
                onClick={() => onCategoryClick?.(cat.categoryId)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: cat.categoryColor }}
                  />
                  <span className="text-sm font-medium flex-1 min-w-0 truncate">
                    {cat.categoryName}
                  </span>
                  <span className="text-sm font-medium tabular-nums shrink-0">
                    {formatCurrency(cat.total)}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums shrink-0 w-12 text-right">
                    {cat.percentage.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{
                      width: `${Math.min(cat.percentage, 100)}%`,
                      backgroundColor: cat.categoryColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
