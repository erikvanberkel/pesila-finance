import { useMemo, useCallback } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useImportStore } from '@/stores/import-store'
import { formatCurrency, formatDate } from '@/lib/utils'

export function DuplicateReview() {
  const parsedTransactions = useImportStore((s) => s.parsedTransactions)
  const duplicateIndices = useImportStore((s) => s.duplicateIndices)
  const excludedIndices = useImportStore((s) => s.excludedIndices)
  const setAllExcluded = useImportStore((s) => s.setAllExcluded)

  const duplicateTransactions = useMemo(() => {
    return Array.from(duplicateIndices).map((i) => ({
      index: i,
      transaction: parsedTransactions[i],
    }))
  }, [duplicateIndices, parsedTransactions])

  const handleExcludeAll = useCallback(() => {
    const next = new Set(excludedIndices)
    for (const i of duplicateIndices) {
      next.add(i)
    }
    setAllExcluded(next)
  }, [duplicateIndices, excludedIndices, setAllExcluded])

  const handleIncludeAll = useCallback(() => {
    const next = new Set(excludedIndices)
    for (const i of duplicateIndices) {
      next.delete(i)
    }
    setAllExcluded(next)
  }, [duplicateIndices, excludedIndices, setAllExcluded])

  if (duplicateIndices.size === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-base">
              {duplicateIndices.size} Potential{' '}
              {duplicateIndices.size === 1 ? 'Duplicate' : 'Duplicates'} Found
            </CardTitle>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExcludeAll}>
              Exclude All
            </Button>
            <Button variant="outline" size="sm" onClick={handleIncludeAll}>
              Include All
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {duplicateTransactions.map(({ index, transaction }) => {
            const isExcluded = excludedIndices.has(index)
            return (
              <div
                key={index}
                className={
                  'flex items-center justify-between rounded-md border px-3 py-2 text-sm' +
                  (isExcluded ? ' opacity-50' : '')
                }
              >
                <div className="flex items-center gap-4">
                  <span className="text-muted-foreground">
                    {formatDate(transaction.date)}
                  </span>
                  <span className="font-medium">
                    {transaction.description || transaction.merchant || '—'}
                  </span>
                </div>
                <span className="tabular-nums">{formatCurrency(transaction.amount)}</span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
