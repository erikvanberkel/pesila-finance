import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { type CategoryPieSlice } from '@/hooks/use-chart-data'
import { formatCurrency } from '@/lib/utils'
import { ChartTooltip } from './chart-tooltip'

interface CategoryPieChartProps {
  data: CategoryPieSlice[]
  onSliceClick?: (categoryId: string) => void
}

export function CategoryPieChart({ data, onSliceClick }: CategoryPieChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[350px] items-center justify-center text-sm text-muted-foreground">
        No data for this period
      </div>
    )
  }

  const total = data.reduce((sum, entry) => sum + entry.value, 0)

  return (
    <div className="relative h-[350px]">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-lg font-semibold">{formatCurrency(total)}</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={80}
            outerRadius={130}
            paddingAngle={2}
            cursor={onSliceClick ? 'pointer' : undefined}
            onClick={(entry) => {
              if (onSliceClick && entry?.categoryId) {
                onSliceClick(entry.categoryId)
              }
            }}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
          <Legend
            formatter={(value: string) => (
              <span className="text-xs text-foreground">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
