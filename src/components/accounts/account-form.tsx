import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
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
import { Badge } from '@/components/ui/badge'
import { createAccountWithCategories, updateAccount } from '@/services/account-service'
import { useImportProfiles } from '@/hooks/use-import-profiles'
import type { Account } from '@/types'
import type { CategoryPreset } from '@/lib/constants'

interface AccountFormProps {
  account?: Account
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: (accountId: string) => void
}

interface FormState {
  name: string
  institution: string
  accountNumbers: string[]
  importProfileId: string
  preset: CategoryPreset
}

const EMPTY_FORM: FormState = {
  name: '',
  institution: '',
  accountNumbers: [],
  importProfileId: '',
  preset: 'business',
}

function toFormState(account: Account): FormState {
  return {
    name: account.name,
    institution: account.institution,
    accountNumbers: account.accountNumbers ?? [],
    importProfileId: account.importProfileId ?? '',
    preset: 'none',
  }
}

export function AccountForm({ account, open, onOpenChange, onCreated }: AccountFormProps) {
  const isEdit = account !== undefined
  const { profiles } = useImportProfiles()

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [accountNumberInput, setAccountNumberInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [nameError, setNameError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(account ? toFormState(account) : EMPTY_FORM)
      setAccountNumberInput('')
      setNameError('')
    }
  }, [open, account])

  const addAccountNumber = () => {
    const trimmed = accountNumberInput.trim()
    if (!trimmed) return
    if (form.accountNumbers.some((n) => n.replace(/\s/g, '') === trimmed.replace(/\s/g, ''))) {
      toast.warning('Account number already added')
      return
    }
    setForm((prev) => ({
      ...prev,
      accountNumbers: [...prev.accountNumbers, trimmed],
    }))
    setAccountNumberInput('')
  }

  const removeAccountNumber = (num: string) => {
    setForm((prev) => ({
      ...prev,
      accountNumbers: prev.accountNumbers.filter((n) => n !== num),
    }))
  }

  const handleAccountNumberKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addAccountNumber()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setNameError('Name is required')
      return
    }

    setIsSubmitting(true)
    try {
      if (isEdit) {
        await updateAccount(account.id, {
          name: form.name.trim(),
          institution: form.institution.trim(),
          accountNumbers: form.accountNumbers,
          importProfileId: form.importProfileId || null,
        })
        toast.success('Account updated')
      } else {
        const id = await createAccountWithCategories(
          {
            name: form.name.trim(),
            institution: form.institution.trim(),
            accountNumbers: form.accountNumbers,
            importProfileId: form.importProfileId || null,
          },
          form.preset
        )
        toast.success('Account created')
        onCreated?.(id)
      }
      onOpenChange(false)
    } catch {
      toast.error(isEdit ? 'Failed to update account' : 'Failed to create account')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Account' : 'New Account'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update your bank account details.'
              : 'Add a bank account and choose a category preset.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="acc-name">Name</Label>
            <Input
              id="acc-name"
              placeholder="e.g. Business Checking"
              value={form.name}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, name: e.target.value }))
                if (nameError) setNameError('')
              }}
              aria-invalid={!!nameError}
            />
            {nameError && <p className="text-xs text-destructive">{nameError}</p>}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="acc-institution">Institution</Label>
            <Input
              id="acc-institution"
              placeholder="e.g. ING, ABN AMRO"
              value={form.institution}
              onChange={(e) => setForm((prev) => ({ ...prev, institution: e.target.value }))}
            />
          </div>

          <div className="grid gap-2">
            <Label>Account Numbers</Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. NL91ABNA0417164300"
                value={accountNumberInput}
                onChange={(e) => setAccountNumberInput(e.target.value)}
                onKeyDown={handleAccountNumberKeyDown}
              />
              <Button type="button" variant="outline" size="sm" onClick={addAccountNumber}>
                Add
              </Button>
            </div>
            {form.accountNumbers.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {form.accountNumbers.map((num) => (
                  <Badge key={num} variant="secondary" className="gap-1 font-mono text-xs">
                    {num}
                    <button
                      type="button"
                      onClick={() => removeAccountNumber(num)}
                      className="ml-0.5 rounded-full hover:bg-muted"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Used for detecting transfers between your accounts.
            </p>
          </div>

          {profiles.length > 0 && (
            <div className="grid gap-2">
              <Label htmlFor="acc-profile">Import Profile</Label>
              <Select
                value={form.importProfileId || '__none__'}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, importProfileId: v === '__none__' ? '' : v }))
                }
              >
                <SelectTrigger id="acc-profile">
                  <SelectValue placeholder="Select profile" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {profiles.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {!isEdit && (
            <div className="grid gap-2">
              <Label htmlFor="acc-preset">Category Preset</Label>
              <Select
                value={form.preset}
                onValueChange={(v) => setForm((prev) => ({ ...prev, preset: v as CategoryPreset }))}
              >
                <SelectTrigger id="acc-preset">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Creates a predefined set of categories for this account.
              </p>
            </div>
          )}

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
                ? isEdit ? 'Saving...' : 'Creating...'
                : isEdit ? 'Save Changes' : 'Create Account'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
