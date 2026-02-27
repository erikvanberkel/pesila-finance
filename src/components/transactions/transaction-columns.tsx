import { type ColumnDef } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TransactionRowActions } from './transaction-row-actions'
import { resolveIcon } from '@/components/categories/category-icon-picker'
import { useFilterStore, type SortField } from '@/stores/filter-store'
import { TransactionType } from '@/types'
import type { Transaction, Category } from '@/types'
import { formatCurrency, formatDate, cn } from '@/lib/utils'

function SortableHeader({
  field,
  label,
}: {
  field: SortField
  label: string
}) {
  const sortField = useFilterStore((s) => s.sortField)
  const sortDirection = useFilterStore((s) => s.sortDirection)
  const setSort = useFilterStore((s) => s.setSort)

  const isActive = sortField === field

  const handleClick = () => {
    if (isActive) {
      setSort(field, sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSort(field, 'asc')
    }
  }

  const Icon = isActive
    ? sortDirection === 'asc'
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown

  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-3 h-8"
      onClick={handleClick}
    >
      {label}
      <Icon className="size-4" />
    </Button>
  )
}

export function getTransactionColumns(options: {
  categories: Category[]
  showOffsetAccount?: boolean
  showPaymentReference?: boolean
  onEdit: (txn: Transaction) => void
  onDelete: (txn: Transaction) => void
  onViewDetail: (txn: Transaction) => void
}): ColumnDef<Transaction>[] {
  const { categories, onEdit, onDelete, onViewDetail } = options

  const categoryMap = new Map(categories.map((c) => [c.id, c]))

  return [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          onClick={(e) => e.stopPropagation()}
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 40,
    },
    {
      accessorKey: 'date',
      header: () => <SortableHeader field="date" label="Date" />,
      cell: ({ row }) => {
        const date = row.getValue<Date>('date')
        return <span className="text-sm">{formatDate(date)}</span>
      },
    },
    {
      accessorKey: 'merchant',
      header: () => <SortableHeader field="description" label="Description" />,
      cell: ({ row }) => {
        const merchant = row.getValue<string>('merchant')
        const description = row.original.description
        return (
          <div className="max-w-[250px]">
            <span className="block truncate text-sm font-medium" title={merchant || description}>
              {merchant || description}
            </span>
            {merchant && description && (
              <span className="block truncate text-xs text-muted-foreground" title={description}>
                {description}
              </span>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: 'offsetAccount',
      header: 'Offset Account',
      cell: ({ row }) => {
        const value = row.getValue<string>('offsetAccount')
        return value ? (
          <span className="block max-w-[150px] truncate text-sm" title={value}>
            {value}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )
      },
    },
    {
      accessorKey: 'paymentReference',
      header: 'Payment Ref',
      cell: ({ row }) => {
        const value = row.getValue<string>('paymentReference')
        return value ? (
          <span className="block max-w-[150px] truncate text-sm" title={value}>
            {value}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )
      },
    },
    {
      accessorKey: 'categoryId',
      header: 'Category',
      cell: ({ row }) => {
        const categoryId = row.getValue<string | null>('categoryId')
        const category = categoryId ? categoryMap.get(categoryId) : null

        if (!category) {
          return (
            <Badge variant="outline" className="text-muted-foreground">
              Uncategorized
            </Badge>
          )
        }

        const Icon = resolveIcon(category.icon)
        return (
          <Badge
            variant="secondary"
            className="gap-1.5"
            style={{ backgroundColor: `${category.color}20`, color: category.color }}
          >
            <Icon className="size-3" />
            {category.name}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'amount',
      header: () => <SortableHeader field="amount" label="Amount" />,
      cell: ({ row }) => {
        const amount = row.getValue<number>('amount')
        const type = row.original.type
        const isPositive = type === TransactionType.INCOME || (type === TransactionType.TRANSFER && amount > 0)

        return (
          <span
            className={cn(
              'text-sm font-medium tabular-nums',
              isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
            )}
          >
            {isPositive ? '+' : '-'}{formatCurrency(Math.abs(amount))}
          </span>
        )
      },
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => {
        const type = row.getValue<TransactionType>('type')
        const variantMap: Record<TransactionType, 'secondary' | 'destructive' | 'outline'> = {
          [TransactionType.INCOME]: 'secondary',
          [TransactionType.EXPENSE]: 'destructive',
          [TransactionType.TRANSFER]: 'outline',
        }
        const labelMap: Record<TransactionType, string> = {
          [TransactionType.INCOME]: 'Income',
          [TransactionType.EXPENSE]: 'Expense',
          [TransactionType.TRANSFER]: 'Transfer',
        }

        return <Badge variant={variantMap[type]}>{labelMap[type]}</Badge>
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div onClick={(e) => e.stopPropagation()}>
          <TransactionRowActions
            transaction={row.original}
            onEdit={onEdit}
            onDelete={onDelete}
            onViewDetail={onViewDetail}
          />
        </div>
      ),
      size: 40,
    },
  ]
}
