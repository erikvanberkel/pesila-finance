import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import {
  type CategoryTrendPoint,
  type CategoryTrendMeta,
} from '@/hooks/use-chart-data'
import { formatCurrencyCompact } from '@/lib/date-utils'
import { ChartTooltip } from './chart-tooltip'

interface CategoryTrendChartProps {
  data: CategoryTrendPoint[]
  categories: CategoryTrendMeta[]
}

export function CategoryTrendChart({
  data,
  categories,
}: CategoryTrendChartProps) {
  if (data.length === 0 || categories.length === 0) {
    return (
      <div className="flex h-[350px] items-center justify-center text-sm text-muted-foreground">
        No data for this period
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={350}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 12, className: 'fill-muted-foreground' }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tickFormatter={formatCurrencyCompact}
          tick={{ fontSize: 12, className: 'fill-muted-foreground' }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip content={<ChartTooltip />} />
        <Legend
          formatter={(value: string) => (
            <span className="text-xs text-foreground">{value}</span>
          )}
        />
        {categories.map((cat) => (
          <Area
            key={cat.key}
            type="monotone"
            dataKey={cat.key}
            name={cat.name}
            stackId="1"
            fill={cat.color}
            stroke={cat.color}
            fillOpacity={0.6}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}
