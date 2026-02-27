import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createTransaction, updateTransaction } from '@/services/transaction-service'
import { useCategories } from '@/hooks/use-categories'
import { useUIStore } from '@/stores/ui-store'
import { TransactionType } from '@/types'
import type { Transaction } from '@/types'
import { resolveIcon } from '@/components/categories/category-icon-picker'

interface TransactionFormProps {
  transaction?: Transaction
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface FormState {
  date: string
  description: string
  merchant: string
  amount: string
  type: TransactionType
  categoryId: string
  notes: string
  offsetAccount: string
  paymentReference: string
}

const EMPTY_FORM: FormState = {
  date: new Date().toISOString().split('T')[0],
  description: '',
  merchant: '',
  amount: '',
  type: TransactionType.EXPENSE,
  categoryId: '',
  notes: '',
  offsetAccount: '',
  paymentReference: '',
}

function toFormState(txn: Transaction): FormState {
  return {
    date: txn.date instanceof Date
      ? txn.date.toISOString().split('T')[0]
      : new Date(txn.date).toISOString().split('T')[0],
    description: txn.description,
    merchant: txn.merchant,
    amount: String(txn.type === TransactionType.TRANSFER ? txn.amount : Math.abs(txn.amount)),
    type: txn.type,
    categoryId: txn.categoryId ?? '',
    notes: txn.notes,
    offsetAccount: txn.offsetAccount ?? '',
    paymentReference: txn.paymentReference ?? '',
  }
}

export function TransactionForm({
  transaction,
  open,
  onOpenChange,
}: TransactionFormProps) {
  const isEdit = transaction !== undefined
  const { categories } = useCategories()
  const activeAccountId = useUIStore((s) => s.activeAccountId)

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  // Reset form when dialog opens or transaction changes
  useEffect(() => {
    if (open) {
      setForm(transaction ? toFormState(transaction) : EMPTY_FORM)
      setErrors({})
    }
  }, [open, transaction])

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormState, string>> = {}

    if (!form.date) {
      newErrors.date = 'Date is required'
    }
    if (!form.description.trim()) {
      newErrors.description = 'Description is required'
    }
    if (!form.amount || Number(form.amount) === 0) {
      newErrors.amount = 'Amount is required'
    } else if (form.type !== TransactionType.TRANSFER && Number(form.amount) < 0) {
      newErrors.amount = 'Amount must be positive'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setIsSubmitting(true)
    try {
      const amount = Number(form.amount)
      const date = new Date(form.date + 'T00:00:00')

      if (isEdit) {
        await updateTransaction(transaction.id, {
          date,
          description: form.description.trim(),
          merchant: form.merchant.trim(),
          amount,
          type: form.type,
          categoryId: form.categoryId || null,
          notes: form.notes.trim(),
          offsetAccount: form.offsetAccount.trim(),
          paymentReference: form.paymentReference.trim(),
        })
        toast.success('Transaction updated')
      } else {
        await createTransaction({
          date,
          description: form.description.trim(),
          merchant: form.merchant.trim(),
          amount,
          type: form.type,
          categoryId: form.categoryId || null,
          accountId: activeAccountId,
          notes: form.notes.trim(),
          offsetAccount: form.offsetAccount.trim(),
          paymentReference: form.paymentReference.trim(),
          tags: [],
          importId: null,
          importHash: '',
          isManual: true,
          splitParts: [],
        })
        toast.success('Transaction created')
      }

      onOpenChange(false)
    } catch {
      toast.error(isEdit ? 'Failed to update transaction' : 'Failed to create transaction')
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Transaction' : 'Add Transaction'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the details of this transaction.'
              : 'Enter the details for your new transaction.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          {/* Date */}
          <div className="grid gap-2">
            <Label htmlFor="txn-date">Date</Label>
            <Input
              id="txn-date"
              type="date"
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              aria-invalid={!!errors.date}
            />
            {errors.date && (
              <p className="text-xs text-destructive">{errors.date}</p>
            )}
          </div>

          {/* Description */}
          <div className="grid gap-2">
            <Label htmlFor="txn-description">Description</Label>
            <Input
              id="txn-description"
              placeholder="e.g. Grocery shopping"
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              aria-invalid={!!errors.description}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>

          {/* Merchant */}
          <div className="grid gap-2">
            <Label htmlFor="txn-merchant">Merchant</Label>
            <Input
              id="txn-merchant"
              placeholder="e.g. Walmart"
              value={form.merchant}
              onChange={(e) => updateField('merchant', e.target.value)}
            />
          </div>

          {/* Amount + Type on same row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="txn-amount">Amount</Label>
              <Input
                id="txn-amount"
                type="number"
                step="0.01"
                min={form.type === TransactionType.TRANSFER ? undefined : '0'}
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => updateField('amount', e.target.value)}
                aria-invalid={!!errors.amount}
              />
              {errors.amount && (
                <p className="text-xs text-destructive">{errors.amount}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="txn-type">Type</Label>
              <Select
                value={form.type}
                onValueChange={(value) => updateField('type', value as TransactionType)}
              >
                <SelectTrigger id="txn-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TransactionType.INCOME}>Income</SelectItem>
                  <SelectItem value={TransactionType.EXPENSE}>Expense</SelectItem>
                  <SelectItem value={TransactionType.TRANSFER}>Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Category */}
          <div className="grid gap-2">
            <Label htmlFor="txn-category">Category</Label>
            <Select
              value={form.categoryId}
              onValueChange={(value) => updateField('categoryId', value === '__none__' ? '' : value)}
            >
              <SelectTrigger id="txn-category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">None</SelectItem>
                {categories.sort((a, b) => a.name.localeCompare(b.name)).map((cat) => {
                  const Icon = resolveIcon(cat.icon)
                  return (
                    <SelectItem key={cat.id} value={cat.id}>
                      <Icon className="size-4 shrink-0" style={{ color: cat.color }} />
                      {cat.name}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="grid gap-2">
            <Label htmlFor="txn-notes">Notes</Label>
            <Input
              id="txn-notes"
              placeholder="Optional notes..."
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
            />
          </div>

          {/* Offset Account + Payment Reference on same row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="txn-offset-account">Offset Account</Label>
              <Input
                id="txn-offset-account"
                placeholder="e.g. NL91ABNA0417164300"
                value={form.offsetAccount}
                onChange={(e) => updateField('offsetAccount', e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="txn-payment-ref">Payment Reference</Label>
              <Input
                id="txn-payment-ref"
                placeholder="e.g. 2024-001234"
                value={form.paymentReference}
                onChange={(e) => updateField('paymentReference', e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isEdit
                  ? 'Updating...'
                  : 'Creating...'
                : isEdit
                  ? 'Update'
                  : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
