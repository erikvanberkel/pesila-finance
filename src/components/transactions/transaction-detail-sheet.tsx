import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { deleteTransaction } from '@/services/transaction-service'
import { useCategories } from '@/hooks/use-categories'
import { useAccounts } from '@/hooks/use-accounts'
import { TransactionType } from '@/types'
import type { Transaction } from '@/types'
import { formatCurrency, formatDate, cn } from '@/lib/utils'

interface TransactionDetailSheetProps {
  transaction: Transaction | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (txn: Transaction) => void
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm text-muted-foreground shrink-0">{label}</span>
      <span className="text-sm text-right">{children}</span>
    </div>
  )
}

export function TransactionDetailSheet({
  transaction,
  open,
  onOpenChange,
  onEdit,
}: TransactionDetailSheetProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const { categories } = useCategories()
  const categoryMap = new Map(categories.map((c) => [c.id, c]))

  const { accounts } = useAccounts()
  const accountMap = new Map(accounts.map((a) => [a.id, a]))

  if (!transaction) return null

  const category = transaction.categoryId
    ? categoryMap.get(transaction.categoryId)
    : null

  const account = transaction.accountId
    ? accountMap.get(transaction.accountId)
    : null

  const isPositive = transaction.type === TransactionType.INCOME ||
    (transaction.type === TransactionType.TRANSFER && transaction.amount > 0)

  const typeVariantMap: Record<TransactionType, 'secondary' | 'destructive' | 'outline'> = {
    [TransactionType.INCOME]: 'secondary',
    [TransactionType.EXPENSE]: 'destructive',
    [TransactionType.TRANSFER]: 'outline',
  }

  const typeLabelMap: Record<TransactionType, string> = {
    [TransactionType.INCOME]: 'Income',
    [TransactionType.EXPENSE]: 'Expense',
    [TransactionType.TRANSFER]: 'Transfer',
  }

  const handleDelete = async () => {
    try {
      await deleteTransaction(transaction.id)
      toast.success('Transaction deleted')
      setShowDeleteDialog(false)
      onOpenChange(false)
    } catch {
      toast.error('Failed to delete transaction')
    }
  }

  const formatTimestamp = (date: Date) => {
    const d = date instanceof Date ? date : new Date(date)
    return formatDate(d, 'MMM d, yyyy h:mm a')
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="flex flex-col overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Transaction Details</SheetTitle>
            <SheetDescription>
              {transaction.isManual ? 'Manually created' : 'Imported'} transaction
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 space-y-6 px-4">
            {/* Amount hero */}
            <div className="text-center">
              <p
                className={cn(
                  'text-3xl font-bold tabular-nums',
                  isPositive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                )}
              >
                {isPositive ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {transaction.description}
              </p>
            </div>

            <Separator />

            {/* Details grid */}
            <div className="space-y-3">
              <DetailRow label="Date">
                {formatDate(
                  transaction.date instanceof Date
                    ? transaction.date
                    : new Date(transaction.date)
                )}
              </DetailRow>

              {transaction.merchant && (
                <DetailRow label="Merchant">{transaction.merchant}</DetailRow>
              )}

              <DetailRow label="Type">
                <Badge variant={typeVariantMap[transaction.type]}>
                  {typeLabelMap[transaction.type]}
                </Badge>
              </DetailRow>

              <DetailRow label="Category">
                {category ? (
                  <Badge
                    variant="secondary"
                    style={{
                      backgroundColor: `${category.color}20`,
                      color: category.color,
                    }}
                  >
                    {category.name}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground">Uncategorized</span>
                )}
              </DetailRow>

              {account && (
                <DetailRow label="Account">
                  <span>{account.name}</span>
                  {account.institution && (
                    <span className="text-muted-foreground"> ({account.institution})</span>
                  )}
                </DetailRow>
              )}

              {transaction.offsetAccount && (
                <DetailRow label="Offset Account">
                  {transaction.offsetAccount}
                </DetailRow>
              )}

              {transaction.paymentReference && (
                <DetailRow label="Payment Reference">
                  {transaction.paymentReference}
                </DetailRow>
              )}

              {transaction.tags.length > 0 && (
                <DetailRow label="Tags">
                  <div className="flex flex-wrap justify-end gap-1">
                    {transaction.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </DetailRow>
              )}

              <DetailRow label="Notes">
                {transaction.notes || <span className="text-muted-foreground">—</span>}
              </DetailRow>
            </div>

            {/* Split parts */}
            {transaction.splitParts.length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Split Details
                  </p>
                  {transaction.splitParts.map((part, i) => {
                    const splitCat = categoryMap.get(part.categoryId)
                    return (
                      <div key={i} className="flex items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          {splitCat ? (
                            <Badge
                              variant="secondary"
                              className="shrink-0"
                              style={{
                                backgroundColor: `${splitCat.color}20`,
                                color: splitCat.color,
                              }}
                            >
                              {splitCat.name}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">Uncategorized</span>
                          )}
                          {part.note && (
                            <span className="truncate text-muted-foreground">{part.note}</span>
                          )}
                        </div>
                        <span className="shrink-0 font-medium tabular-nums">
                          {formatCurrency(part.amount)}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </>
            )}

            {/* Import info */}
            {!transaction.isManual && (
              <>
                <Separator />
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Import Info
                  </p>
                  {transaction.importId && (
                    <DetailRow label="Import ID">
                      <span className="font-mono text-xs">{transaction.importId}</span>
                    </DetailRow>
                  )}
                  {transaction.importHash && (
                    <DetailRow label="Hash">
                      <span className="font-mono text-xs truncate max-w-[180px] inline-block">
                        {transaction.importHash}
                      </span>
                    </DetailRow>
                  )}
                </div>
              </>
            )}

            {/* Timestamps */}
            <Separator />
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Timestamps
              </p>
              <DetailRow label="Created">
                {formatTimestamp(transaction.createdAt)}
              </DetailRow>
              <DetailRow label="Updated">
                {formatTimestamp(transaction.updatedAt)}
              </DetailRow>
            </div>
          </div>

          {/* Footer actions */}
          <div className="mt-auto flex gap-2 border-t p-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                onOpenChange(false)
                onEdit(transaction)
              }}
            >
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="size-4" />
              Delete
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete transaction</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this transaction? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
