import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, AlertCircle, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { useImportStore } from '@/stores/import-store'
import { cn } from '@/lib/utils'

export function ImportSummary() {
  const importedCount = useImportStore((s) => s.importedCount)
  const duplicateCount = useImportStore((s) => s.duplicateCount)
  const errorCount = useImportStore((s) => s.errorCount)
  const reset = useImportStore((s) => s.reset)
  const navigate = useNavigate()

  const total = importedCount + duplicateCount + errorCount
  const progressValue = total > 0 ? (importedCount / total) * 100 : 0
  const hasErrors = errorCount > 0

  const stats = useMemo(
    () => [
      {
        label: 'Imported',
        value: importedCount,
        className: 'text-emerald-600 dark:text-emerald-400',
      },
      {
        label: 'Duplicates Skipped',
        value: duplicateCount,
        className: 'text-amber-600 dark:text-amber-400',
      },
      {
        label: 'Errors',
        value: errorCount,
        className: 'text-destructive',
      },
    ],
    [importedCount, duplicateCount, errorCount]
  )

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="flex justify-center">
          {hasErrors ? (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
              <AlertCircle className="h-7 w-7 text-amber-600 dark:text-amber-400" />
            </div>
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
              <CheckCircle2 className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            </div>
          )}
        </div>
        <CardTitle className="text-xl">
          {hasErrors ? 'Import Completed with Errors' : 'Import Successful'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Progress value={progressValue} />

        <div className="grid grid-cols-3 gap-4 text-center">
          {stats.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className={cn('text-2xl font-bold tabular-nums', stat.className)}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        <Separator />

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={() => navigate('/transactions')}>
            <BarChart3 className="h-4 w-4" />
            View Transactions
          </Button>
          <Button variant="outline" onClick={reset}>
            Import Another
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
