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
import { CategoryIconPicker } from '@/components/categories/category-icon-picker'
import { CategoryColorPicker } from '@/components/categories/category-color-picker'
import { createCategory, updateCategory } from '@/services/category-service'
import { useCategories } from '@/hooks/use-categories'
import { useUIStore } from '@/stores/ui-store'
import type { Category } from '@/types'

interface CategoryFormProps {
  category?: Category
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface FormState {
  name: string
  icon: string
  color: string
}

const EMPTY_FORM: FormState = {
  name: '',
  icon: 'help-circle',
  color: '#9ca3af',
}

function toFormState(cat: Category): FormState {
  return {
    name: cat.name,
    icon: cat.icon,
    color: cat.color,
  }
}

export function CategoryForm({ category, open, onOpenChange }: CategoryFormProps) {
  const isEdit = category !== undefined
  const { categories } = useCategories()
  const activeAccountId = useUIStore((s) => s.activeAccountId)

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [nameError, setNameError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(category ? toFormState(category) : EMPTY_FORM)
      setNameError('')
    }
  }, [open, category])

  const validate = (): boolean => {
    if (!form.name.trim()) {
      setNameError('Name is required')
      return false
    }
    setNameError('')
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    try {
      if (isEdit) {
        await updateCategory(category.id, {
          name: form.name.trim(),
          icon: form.icon,
          color: form.color,
        })
        toast.success('Category updated')
      } else {
        await createCategory({
          name: form.name.trim(),
          icon: form.icon,
          color: form.color,
          parentId: null,
          accountId: activeAccountId!,
          isDefault: false,
          sortOrder: categories.length,
        })
        toast.success('Category created')
      }
      onOpenChange(false)
    } catch {
      toast.error(isEdit ? 'Failed to update category' : 'Failed to create category')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Category' : 'New Category'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the name, icon, or color for this category.'
              : 'Create a new category to organize your transactions.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          {/* Name */}
          <div className="grid gap-2">
            <Label htmlFor="cat-name">Name</Label>
            <Input
              id="cat-name"
              placeholder="e.g. Subscriptions"
              value={form.name}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, name: e.target.value }))
                if (nameError) setNameError('')
              }}
              aria-invalid={!!nameError}
            />
            {nameError && (
              <p className="text-xs text-destructive">{nameError}</p>
            )}
          </div>

          {/* Icon + Color on same row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Icon</Label>
              <CategoryIconPicker
                value={form.icon}
                onChange={(icon) => setForm((prev) => ({ ...prev, icon }))}
              />
            </div>

            <div className="grid gap-2">
              <Label>Color</Label>
              <CategoryColorPicker
                value={form.color}
                onChange={(color) => setForm((prev) => ({ ...prev, color }))}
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
                  ? 'Saving...'
                  : 'Creating...'
                : isEdit
                  ? 'Save Changes'
                  : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
