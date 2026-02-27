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
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createRule, updateRule } from '@/services/rule-service'
import { useCategories } from '@/hooks/use-categories'
import { useUIStore } from '@/stores/ui-store'
import { resolveIcon } from '@/components/categories/category-icon-picker'
import { RuleField, RuleMatchType } from '@/types'
import type { CategorizationRule } from '@/types'

interface RuleFormProps {
  rule?: CategorizationRule
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface FormState {
  name: string
  field: RuleField
  matchType: RuleMatchType
  pattern: string
  categoryId: string
  amountMin: string
  amountMax: string
  isEnabled: boolean
}

const EMPTY_FORM: FormState = {
  name: '',
  field: RuleField.DESCRIPTION,
  matchType: RuleMatchType.CONTAINS,
  pattern: '',
  categoryId: '',
  amountMin: '',
  amountMax: '',
  isEnabled: true,
}

function toFormState(rule: CategorizationRule): FormState {
  return {
    name: rule.name,
    field: rule.field,
    matchType: rule.matchType,
    pattern: rule.pattern,
    categoryId: rule.categoryId,
    amountMin: rule.amountMin !== null ? String(rule.amountMin) : '',
    amountMax: rule.amountMax !== null ? String(rule.amountMax) : '',
    isEnabled: rule.isEnabled,
  }
}

const MATCH_TYPE_LABELS: Record<RuleMatchType, string> = {
  [RuleMatchType.CONTAINS]: 'Contains',
  [RuleMatchType.STARTS_WITH]: 'Starts With',
  [RuleMatchType.ENDS_WITH]: 'Ends With',
  [RuleMatchType.EXACT]: 'Exact Match',
  [RuleMatchType.REGEX]: 'Regex',
}

const PATTERN_PLACEHOLDERS: Record<RuleMatchType, string> = {
  [RuleMatchType.CONTAINS]: 'e.g. grocery',
  [RuleMatchType.STARTS_WITH]: 'e.g. Amazon',
  [RuleMatchType.ENDS_WITH]: 'e.g. Inc.',
  [RuleMatchType.EXACT]: 'e.g. Walmart Supercenter',
  [RuleMatchType.REGEX]: 'e.g. ^(amazon|aws).*',
}

export function RuleForm({ rule, open, onOpenChange }: RuleFormProps) {
  const isEdit = rule !== undefined
  const { categories } = useCategories()
  const activeAccountId = useUIStore((s) => s.activeAccountId)

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  useEffect(() => {
    if (open) {
      setForm(rule ? toFormState(rule) : EMPTY_FORM)
      setErrors({})
    }
  }, [open, rule])

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormState, string>> = {}

    if (!form.name.trim()) {
      newErrors.name = 'Name is required'
    }
    if (!form.pattern.trim()) {
      newErrors.pattern = 'Pattern is required'
    }
    if (!form.categoryId) {
      newErrors.categoryId = 'Category is required'
    }
    if (form.matchType === RuleMatchType.REGEX) {
      try {
        new RegExp(form.pattern)
      } catch {
        newErrors.pattern = 'Invalid regular expression'
      }
    }
    if (form.amountMin && form.amountMax) {
      if (Number(form.amountMin) > Number(form.amountMax)) {
        newErrors.amountMax = 'Max must be greater than Min'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setIsSubmitting(true)
    try {
      const data = {
        name: form.name.trim(),
        field: form.field,
        matchType: form.matchType,
        pattern: form.pattern.trim(),
        categoryId: form.categoryId,
        accountId: activeAccountId!,
        amountMin: form.amountMin ? Number(form.amountMin) : null,
        amountMax: form.amountMax ? Number(form.amountMax) : null,
        isEnabled: form.isEnabled,
      }

      if (isEdit) {
        await updateRule(rule.id, data)
        toast.success('Rule updated')
      } else {
        await createRule(data)
        toast.success('Rule created')
      }

      onOpenChange(false)
    } catch {
      toast.error(isEdit ? 'Failed to update rule' : 'Failed to create rule')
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
          <DialogTitle>{isEdit ? 'Edit Rule' : 'Add Rule'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the conditions for this categorization rule.'
              : 'Define conditions to automatically categorize transactions.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          {/* Name */}
          <div className="grid gap-2">
            <Label htmlFor="rule-name">Name</Label>
            <Input
              id="rule-name"
              placeholder="e.g. Grocery stores"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Field + Match Type on same row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="rule-field">Field</Label>
              <Select
                value={form.field}
                onValueChange={(value) => updateField('field', value as RuleField)}
              >
                <SelectTrigger id="rule-field">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={RuleField.DESCRIPTION}>Description</SelectItem>
                  <SelectItem value={RuleField.MERCHANT}>Merchant</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="rule-match-type">Match Type</Label>
              <Select
                value={form.matchType}
                onValueChange={(value) => updateField('matchType', value as RuleMatchType)}
              >
                <SelectTrigger id="rule-match-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MATCH_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Pattern */}
          <div className="grid gap-2">
            <Label htmlFor="rule-pattern">Pattern</Label>
            <Input
              id="rule-pattern"
              placeholder={PATTERN_PLACEHOLDERS[form.matchType]}
              value={form.pattern}
              onChange={(e) => updateField('pattern', e.target.value)}
              aria-invalid={!!errors.pattern}
              className={form.matchType === RuleMatchType.REGEX ? 'font-mono text-sm' : ''}
            />
            {errors.pattern && (
              <p className="text-xs text-destructive">{errors.pattern}</p>
            )}
          </div>

          {/* Category */}
          <div className="grid gap-2">
            <Label htmlFor="rule-category">Category</Label>
            <Select
              value={form.categoryId}
              onValueChange={(value) => updateField('categoryId', value)}
            >
              <SelectTrigger id="rule-category" aria-invalid={!!errors.categoryId}>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => {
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
            {errors.categoryId && (
              <p className="text-xs text-destructive">{errors.categoryId}</p>
            )}
          </div>

          {/* Amount Range */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="rule-amount-min">Amount Min</Label>
              <Input
                id="rule-amount-min"
                type="number"
                step="0.01"
                min="0"
                placeholder="Optional"
                value={form.amountMin}
                onChange={(e) => updateField('amountMin', e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="rule-amount-max">Amount Max</Label>
              <Input
                id="rule-amount-max"
                type="number"
                step="0.01"
                min="0"
                placeholder="Optional"
                value={form.amountMax}
                onChange={(e) => updateField('amountMax', e.target.value)}
                aria-invalid={!!errors.amountMax}
              />
              {errors.amountMax && (
                <p className="text-xs text-destructive">{errors.amountMax}</p>
              )}
            </div>
          </div>

          {/* Enabled */}
          <div className="flex items-center justify-between">
            <Label htmlFor="rule-enabled">Enabled</Label>
            <Switch
              id="rule-enabled"
              checked={form.isEnabled}
              onCheckedChange={(checked) => updateField('isEnabled', checked)}
            />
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
