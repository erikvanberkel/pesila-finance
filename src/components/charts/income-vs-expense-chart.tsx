import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { type IncomeVsExpensePoint } from '@/hooks/use-chart-data'
import { formatCurrencyCompact } from '@/lib/date-utils'
import { ChartTooltip } from './chart-tooltip'

interface IncomeVsExpenseChartProps {
  data: IncomeVsExpensePoint[]
  onBarClick?: (period: string) => void
}

export function IncomeVsExpenseChart({
  data,
  onBarClick,
}: IncomeVsExpenseChartProps) {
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
        <Legend
          formatter={(value: string) => (
            <span className="text-xs text-foreground">{value}</span>
          )}
        />
        <Bar
          dataKey="income"
          name="Income"
          fill="var(--chart-2)"
          radius={[4, 4, 0, 0]}
          cursor={onBarClick ? 'pointer' : undefined}
          onClick={(_d, index) => {
            if (onBarClick && index >= 0 && data[index]) {
              onBarClick(data[index].period)
            }
          }}
        />
        <Bar
          dataKey="expenses"
          name="Expenses"
          fill="var(--chart-5)"
          radius={[4, 4, 0, 0]}
          cursor={onBarClick ? 'pointer' : undefined}
          onClick={(_d, index) => {
            if (onBarClick && index >= 0 && data[index]) {
              onBarClick(data[index].period)
            }
          }}
        />
        <Line
          dataKey="netSavings"
          name="Net Savings"
          type="monotone"
          stroke="var(--chart-1)"
          strokeWidth={2}
          dot={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
