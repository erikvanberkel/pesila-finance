import { useMemo, useState, useCallback, useRef, useEffect } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useLiveQuery } from 'dexie-react-hooks'
import { FileX } from 'lucide-react'
import {
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { getTransactionColumns } from './transaction-columns'
import { TransactionForm } from './transaction-form'
import { TransactionDetailSheet } from './transaction-detail-sheet'
import { BulkActionsBar } from './bulk-actions-bar'
import { CategoryQuickSelect } from './category-quick-select'
import { useFilterStore } from '@/stores/filter-store'
import { deleteTransaction, deleteTransactions } from '@/services/transaction-service'
import { updateTransaction } from '@/services/transaction-service'
import { db } from '@/db'
import type { Transaction } from '@/types'
import { toast } from 'sonner'

interface TransactionTableProps {
  transactions: Transaction[]
  total: number
  isLoading: boolean
}

export function TransactionTable({
  transactions,
  total,
  isLoading,
}: TransactionTableProps) {
  const categories = useLiveQuery(() => db.categories.toArray()) ?? []

  const [editTransaction, setEditTransaction] = useState<Transaction | undefined>(undefined)
  const [editOpen, setEditOpen] = useState(false)
  const [detailTransaction, setDetailTransaction] = useState<Transaction | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [quickSelectOpen, setQuickSelectOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})

  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // Scroll to top when filters or sort change
  const filterKey = useFilterStore((s) =>
    `${s.search}|${s.categoryIds.join(',')}|${s.types.join(',')}|${s.sortField}|${s.sortDirection}|${s.dateFrom}|${s.dateTo}|${s.amountMin}|${s.amountMax}`
  )

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 })
  }, [filterKey])

  const handleEdit = useCallback((txn: Transaction) => {
    setEditTransaction(txn)
    setEditOpen(true)
  }, [])

  const handleDelete = useCallback(async (txn: Transaction) => {
    try {
      await deleteTransaction(txn.id)
      toast.success('Transaction deleted')
    } catch {
      toast.error('Failed to delete transaction')
    }
  }, [])

  const handleViewDetail = useCallback((txn: Transaction) => {
    setDetailTransaction(txn)
    setDetailOpen(true)
  }, [])

  const selectedRows = Object.keys(rowSelection).filter((k) => rowSelection[k])
  const selectedCount = selectedRows.length

  const handleBulkCategorize = useCallback(async (categoryId: string) => {
    try {
      const ids = selectedRows.map((idx) => transactions[Number(idx)]?.id).filter(Boolean)
      for (const id of ids) {
        await updateTransaction(id, { categoryId: categoryId || null })
      }
      toast.success(`Categorized ${ids.length} transaction${ids.length !== 1 ? 's' : ''}`)
      setRowSelection({})
      setQuickSelectOpen(false)
    } catch {
      toast.error('Failed to categorize transactions')
    }
  }, [selectedRows, transactions])

  const handleBulkDelete = useCallback(async () => {
    try {
      const ids = selectedRows.map((idx) => transactions[Number(idx)]?.id).filter(Boolean)
      await deleteTransactions(ids)
      toast.success(`Deleted ${ids.length} transaction${ids.length !== 1 ? 's' : ''}`)
      setRowSelection({})
    } catch {
      toast.error('Failed to delete transactions')
    }
  }, [selectedRows, transactions])

  const columns = useMemo(
    () =>
      getTransactionColumns({
        categories,
        onEdit: handleEdit,
        onDelete: handleDelete,
        onViewDetail: handleViewDetail,
      }),
    [categories, handleEdit, handleDelete, handleViewDetail]
  )

  const table = useReactTable({
    data: transactions,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    state: {
      rowSelection,
    },
  })

  const { rows } = table.getRowModel()

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => 41,
    overscan: 10,
  })

  const virtualItems = virtualizer.getVirtualItems()

  if (isLoading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        <div className="min-h-0 flex-1 overflow-hidden rounded-md border">
          <table className="w-full text-sm">
            <thead className="[&_tr]:border-b">
              <TableRow>
                <TableHead className="w-[40px]" />
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="w-[40px]" />
              </TableRow>
            </thead>
            <tbody>
              {Array.from({ length: 12 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                </TableRow>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {/* Scroll container */}
      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-auto rounded-md border"
      >
        <table className="w-full caption-bottom text-sm">
          {/* Sticky header */}
          <thead className="sticky top-0 z-10 bg-background [&_tr]:border-b">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </thead>

          {/* Virtualized body */}
          <tbody className="[&_tr:last-child]:border-0">
            {rows.length > 0 ? (
              <>
                {virtualItems.length > 0 && virtualItems[0].start > 0 && (
                  <tr>
                    <td
                      colSpan={columns.length}
                      style={{ height: virtualItems[0].start, padding: 0, border: 'none' }}
                    />
                  </tr>
                )}

                {virtualItems.map((virtualRow) => {
                  const row = rows[virtualRow.index]
                  return (
                    <TableRow
                      key={row.id}
                      data-index={virtualRow.index}
                      ref={(node) => virtualizer.measureElement(node)}
                      data-state={row.getIsSelected() && 'selected'}
                      className="cursor-pointer"
                      onClick={() => handleViewDetail(row.original)}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  )
                })}

                {virtualItems.length > 0 && (
                  <tr>
                    <td
                      colSpan={columns.length}
                      style={{
                        height:
                          virtualizer.getTotalSize() -
                          (virtualItems[virtualItems.length - 1]?.end ?? 0),
                        padding: 0,
                        border: 'none',
                      }}
                    />
                  </tr>
                )}
              </>
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-48 text-center"
                >
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <FileX className="size-10" />
                    <p className="text-sm font-medium">No transactions found</p>
                    <p className="text-xs">
                      Try adjusting your filters or add a new transaction.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex shrink-0 items-center text-sm text-muted-foreground">
        <span>
          {table.getFilteredSelectedRowModel().rows.length > 0 && (
            <>{table.getFilteredSelectedRowModel().rows.length} of{' '}</>
          )}
          {total} transaction{total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Edit dialog */}
      <TransactionForm
        transaction={editTransaction}
        open={editOpen}
        onOpenChange={(open) => {
          setEditOpen(open)
          if (!open) setEditTransaction(undefined)
        }}
      />

      {/* Detail sheet */}
      <TransactionDetailSheet
        transaction={detailTransaction}
        open={detailOpen}
        onOpenChange={(open) => {
          setDetailOpen(open)
          if (!open) setDetailTransaction(null)
        }}
        onEdit={handleEdit}
      />

      {/* Bulk actions */}
      <BulkActionsBar
        selectedCount={selectedCount}
        onCategorize={() => setQuickSelectOpen(true)}
        onDelete={handleBulkDelete}
      />

      {/* Category quick select for bulk categorize */}
      <CategoryQuickSelect
        open={quickSelectOpen}
        onOpenChange={setQuickSelectOpen}
        onSelect={handleBulkCategorize}
      />
    </div>
  )
}
