import { useMemo, useState, useCallback } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table'
import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronLeft, ChevronRight, FileX } from 'lucide-react'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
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
  const page = useFilterStore((s) => s.page)
  const pageSize = useFilterStore((s) => s.pageSize)
  const setPage = useFilterStore((s) => s.setPage)
  const setPageSize = useFilterStore((s) => s.setPageSize)

  const categories = useLiveQuery(() => db.categories.toArray()) ?? []

  const [editTransaction, setEditTransaction] = useState<Transaction | undefined>(undefined)
  const [editOpen, setEditOpen] = useState(false)
  const [detailTransaction, setDetailTransaction] = useState<Transaction | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [quickSelectOpen, setQuickSelectOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})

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
    manualPagination: true,
    pageCount: Math.ceil(total / pageSize),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    state: {
      pagination: { pageIndex: page, pageSize },
      rowSelection,
    },
  })

  const totalPages = Math.ceil(total / pageSize)

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40px]" />
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="w-[40px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 6 }).map((_, i) => (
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
            </TableBody>
          </Table>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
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
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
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
              ))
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
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>
            {table.getFilteredSelectedRowModel().rows.length > 0 && (
              <>{table.getFilteredSelectedRowModel().rows.length} of{' '}</>
            )}
            {total} transaction{total !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows</span>
            <Select
              value={String(pageSize)}
              onValueChange={(value) => setPageSize(Number(value))}
            >
              <SelectTrigger size="sm" className="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">
              Page {totalPages > 0 ? page + 1 : 0} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon-xs"
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
            >
              <ChevronLeft className="size-4" />
              <span className="sr-only">Previous page</span>
            </Button>
            <Button
              variant="outline"
              size="icon-xs"
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages - 1}
            >
              <ChevronRight className="size-4" />
              <span className="sr-only">Next page</span>
            </Button>
          </div>
        </div>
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
