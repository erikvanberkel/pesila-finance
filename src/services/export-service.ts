import Papa from 'papaparse'
import { format } from 'date-fns'
import { triggerDownload } from '@/lib/download'
import type { Transaction } from '@/types/transaction'
import type { Category } from '@/types/category'

export function exportTransactionsCSV(
  transactions: Transaction[],
  categories: Category[],
): void {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]))

  const rows = transactions.map((txn) => ({
    Date: format(
      txn.date instanceof Date ? txn.date : new Date(txn.date),
      'yyyy-MM-dd',
    ),
    Description: txn.description,
    Merchant: txn.merchant,
    Amount: txn.amount,
    Type: txn.type,
    Category: txn.categoryId
      ? (categoryMap.get(txn.categoryId) ?? 'Unknown')
      : 'Uncategorized',
    Notes: txn.notes,
  }))

  const csv = Papa.unparse(rows)
  const filename = `transactions-${format(new Date(), 'yyyy-MM-dd')}.csv`
  triggerDownload(csv, filename, 'text/csv;charset=utf-8;')
}
