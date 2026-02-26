import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string
  change: number
  icon: React.ElementType
  inverseChange?: boolean
}

export function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  inverseChange = false,
}: StatsCardProps) {
  const isPositive = change >= 0
  const isGood = inverseChange ? !isPositive : isPositive

  const changeColor = isGood
    ? 'text-emerald-600 dark:text-emerald-400'
    : 'text-red-600 dark:text-red-400'

  const formattedChange = `${isPositive ? '+' : ''}${change.toFixed(1)}%`
  const TrendIcon = isPositive ? TrendingUp : TrendingDown

  return (
    <Card>
      <CardContent className="pt-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-muted">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
          <span className="text-sm text-muted-foreground">{title}</span>
        </div>

        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight">{value}</p>
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          <TrendIcon className={cn('h-4 w-4', changeColor)} />
          <span className={cn('text-sm font-medium', changeColor)}>
            {formattedChange}
          </span>
          <span className="text-xs text-muted-foreground">vs previous period</span>
        </div>
      </CardContent>
    </Card>
  )
}
