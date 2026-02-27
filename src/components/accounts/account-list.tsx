import { useState } from 'react'
import { Building2, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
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
import { AccountForm } from '@/components/accounts/account-form'
import { useAccounts } from '@/hooks/use-accounts'
import { useUIStore } from '@/stores/ui-store'
import { deleteAccount } from '@/services/account-service'
import type { Account } from '@/types'

export function AccountList() {
  const { accounts, isLoading } = useAccounts()
  const { activeAccountId, setActiveAccountId } = useUIStore()

  const [formOpen, setFormOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<Account | undefined>(undefined)
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleAdd = () => {
    setEditingAccount(undefined)
    setFormOpen(true)
  }

  const handleEdit = (account: Account) => {
    setEditingAccount(account)
    setFormOpen(true)
  }

  const handleCreated = (accountId: string) => {
    if (!activeAccountId) {
      setActiveAccountId(accountId)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteAccount(deleteTarget.id)
      if (activeAccountId === deleteTarget.id) {
        const remaining = accounts.filter((a) => a.id !== deleteTarget.id)
        setActiveAccountId(remaining.length > 0 ? remaining[0].id : null)
      }
      toast.success(`Deleted "${deleteTarget.name}"`)
    } catch {
      toast.error('Failed to delete account')
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {accounts.map((account) => (
        <div
          key={account.id}
          className="flex items-center justify-between rounded-lg border px-4 py-3"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-medium">{account.name}</p>
              {account.id === activeAccountId && (
                <Badge variant="secondary" className="text-xs">Active</Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {account.institution && (
                <span className="flex items-center gap-1">
                  <Building2 className="size-3" />
                  {account.institution}
                </span>
              )}
              {account.accountNumbers.length > 0 && (
                <span className="font-mono text-xs">
                  {account.accountNumbers.length} account number{account.accountNumbers.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 ml-2">
            <Button
              size="icon"
              variant="ghost"
              className="text-muted-foreground"
              onClick={() => handleEdit(account)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => setDeleteTarget(account)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}

      {accounts.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-8 text-center text-muted-foreground">
          <p className="text-sm">No accounts yet.</p>
        </div>
      )}

      <Button size="sm" variant="outline" onClick={handleAdd}>
        <Plus className="size-4" />
        Add Account
      </Button>

      <AccountForm
        account={editingAccount}
        open={formOpen}
        onOpenChange={setFormOpen}
        onCreated={handleCreated}
      />

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{deleteTarget?.name}&rdquo;?
              This will permanently delete all transactions, categories, and rules
              associated with this account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
