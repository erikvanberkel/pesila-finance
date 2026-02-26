import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { type SpendingOverTimePoint } from '@/hooks/use-chart-data'
import { formatCurrencyCompact } from '@/lib/date-utils'
import { ChartTooltip } from './chart-tooltip'

interface SpendingOverTimeChartProps {
  data: SpendingOverTimePoint[]
  onBarClick?: (period: string) => void
}

export function SpendingOverTimeChart({
  data,
  onBarClick,
}: SpendingOverTimeChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[350px] items-center justify-center text-sm text-muted-foreground">
        No data for this period
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={350}>
      <ComposedChart data={data}>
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
        <Bar
          dataKey="expenses"
          name="Expenses"
          fill="var(--chart-5)"
          radius={[4, 4, 0, 0]}
          cursor={onBarClick ? 'pointer' : undefined}
          onClick={(_data, index) => {
            if (onBarClick && index >= 0 && data[index]) {
              onBarClick(data[index].period)
            }
          }}
        />
        <Line
          dataKey="net"
          name="Net"
          type="monotone"
          stroke="var(--chart-2)"
          strokeWidth={2}
          dot={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
