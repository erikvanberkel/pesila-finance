import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
  eachMonthOfInterval,
  eachWeekOfInterval,
  eachDayOfInterval,
  subMonths,
  subYears,
  differenceInDays,
  format,
  startOfYear,
  endOfYear,
} from 'date-fns'

export type Granularity = 'daily' | 'weekly' | 'monthly'

export interface DateRangePreset {
  label: string
  value: string
  getRange: () => { from: Date; to: Date }
}

export interface PeriodBucket {
  key: string
  label: string
  start: Date
  end: Date
}

export function getDateRangePresets(firstTransactionDate?: Date | null): DateRangePreset[] {
  const now = new Date()
  return [
    {
      label: 'This Month',
      value: 'this-month',
      getRange: () => ({ from: startOfMonth(now), to: endOfMonth(now) }),
    },
    {
      label: 'Last Month',
      value: 'last-month',
      getRange: () => {
        const prev = subMonths(now, 1)
        return { from: startOfMonth(prev), to: endOfMonth(prev) }
      },
    },
    {
      label: 'Last 3 Months',
      value: 'last-3-months',
      getRange: () => ({ from: startOfMonth(subMonths(now, 2)), to: endOfMonth(now) }),
    },
    {
      label: 'Last 6 Months',
      value: 'last-6-months',
      getRange: () => ({ from: startOfMonth(subMonths(now, 5)), to: endOfMonth(now) }),
    },
    {
      label: 'This Year',
      value: 'this-year',
      getRange: () => ({ from: startOfYear(now), to: endOfYear(now) }),
    },
    {
      label: 'Last Year',
      value: 'last-year',
      getRange: () => {
        const prev = subYears(now, 1)
        return { from: startOfYear(prev), to: endOfYear(prev) }
      },
    },
    {
      label: 'All Time',
      value: 'all-time',
      getRange: () => ({ from: firstTransactionDate ? startOfDay(firstTransactionDate) : new Date(2000, 0, 1), to: endOfDay(now) }),
    },
  ]
}

export function getDatePeriodKey(date: Date, granularity: Granularity): string {
  switch (granularity) {
    case 'daily':
      return format(date, 'yyyy-MM-dd')
    case 'weekly': {
      const weekStart = startOfWeek(date, { weekStartsOn: 1 })
      return format(weekStart, 'yyyy-MM-dd')
    }
    case 'monthly':
      return format(date, 'yyyy-MM')
  }
}

export function generatePeriodBuckets(
  from: Date,
  to: Date,
  granularity: Granularity,
): PeriodBucket[] {
  switch (granularity) {
    case 'daily':
      return eachDayOfInterval({ start: from, end: to }).map((day) => ({
        key: format(day, 'yyyy-MM-dd'),
        label: format(day, 'MMM d'),
        start: startOfDay(day),
        end: endOfDay(day),
      }))
    case 'weekly':
      return eachWeekOfInterval({ start: from, end: to }, { weekStartsOn: 1 }).map(
        (weekStart) => ({
          key: format(weekStart, 'yyyy-MM-dd'),
          label: format(weekStart, 'MMM d'),
          start: startOfWeek(weekStart, { weekStartsOn: 1 }),
          end: endOfWeek(weekStart, { weekStartsOn: 1 }),
        }),
      )
    case 'monthly':
      return eachMonthOfInterval({ start: from, end: to }).map((month) => ({
        key: format(month, 'yyyy-MM'),
        label: format(month, "MMM ''yy"),
        start: startOfMonth(month),
        end: endOfMonth(month),
      }))
  }
}

export function getPreviousPeriod(
  from: Date,
  to: Date,
): { from: Date; to: Date } {
  const days = differenceInDays(to, from) + 1
  const prevTo = new Date(from.getTime() - 1)
  const prevFrom = new Date(prevTo.getTime() - (days - 1) * 24 * 60 * 60 * 1000)
  return { from: startOfDay(prevFrom), to: endOfDay(prevTo) }
}

export function formatCurrencyCompact(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(1)}M`
  }
  if (abs >= 1_000) {
    return `${sign}$${(abs / 1_000).toFixed(1)}k`
  }
  return `${sign}$${abs.toFixed(0)}`
}
