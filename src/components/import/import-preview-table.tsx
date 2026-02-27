import { useMemo } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useImportStore } from '@/stores/import-store'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import { TransactionType } from '@/types'

export function ImportPreviewTable() {
  const parsedTransactions = useImportStore((s) => s.parsedTransactions)
  const duplicateIndices = useImportStore((s) => s.duplicateIndices)
  const excludedIndices = useImportStore((s) => s.excludedIndices)
  const toggleExcluded = useImportStore((s) => s.toggleExcluded)

  const stats = useMemo(() => {
    const total = parsedTransactions.length
    const excluded = excludedIndices.size
    const toImport = total - excluded
    return { total, excluded, toImport }
  }, [parsedTransactions.length, excludedIndices])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{stats.toImport}</span> of{' '}
          <span className="font-medium text-foreground">{stats.total}</span> transactions to import
          {stats.excluded > 0 && (
            <span className="ml-1">({stats.excluded} excluded)</span>
          )}
        </p>
      </div>

      <div className="max-h-96 overflow-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10" />
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Merchant</TableHead>
              <TableHead>Offset Account</TableHead>
              <TableHead>Payment Ref</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Type</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {parsedTransactions.map((txn, i) => {
              const isDuplicate = duplicateIndices.has(i)
              const isExcluded = excludedIndices.has(i)

              return (
                <TableRow
                  key={i}
                  className={cn(
                    isDuplicate && !isExcluded && 'bg-amber-50 dark:bg-amber-950/20',
                    isExcluded && 'opacity-50'
                  )}
                >
                  <TableCell>
                    <Checkbox
                      checked={!isExcluded}
                      onCheckedChange={() => toggleExcluded(i)}
                    />
                  </TableCell>
                  <TableCell className="text-xs">
                    {formatDate(txn.date)}
                  </TableCell>
                  <TableCell className="max-w-48 truncate">
                    <div className="flex items-center gap-2">
                      <span className="truncate">{txn.description || '—'}</span>
                      {isDuplicate && (
                        <Badge
                          variant="outline"
                          className="shrink-0 border-amber-300 bg-amber-100 text-amber-700 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                        >
                          Duplicate
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-32 truncate text-muted-foreground">
                    {txn.merchant || '—'}
                  </TableCell>
                  <TableCell className="max-w-32 truncate text-muted-foreground">
                    {txn.offsetAccount || '—'}
                  </TableCell>
                  <TableCell className="max-w-32 truncate text-muted-foreground">
                    {txn.paymentReference || '—'}
                  </TableCell>
                  <TableCell
                    className={cn(
                      'text-right tabular-nums',
                      txn.type === TransactionType.INCOME
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-foreground'
                    )}
                  >
                    {txn.type === TransactionType.INCOME ? '+' : '-'}
                    {formatCurrency(txn.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={cn(
                        'capitalize',
                        txn.type === TransactionType.INCOME &&
                          'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
                        txn.type === TransactionType.EXPENSE &&
                          'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                        txn.type === TransactionType.TRANSFER &&
                          'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      )}
                    >
                      {txn.type}
                    </Badge>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
