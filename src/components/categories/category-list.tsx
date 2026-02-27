import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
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
import { CategoryForm } from '@/components/categories/category-form'
import { resolveIcon } from '@/components/categories/category-icon-picker'
import { useCategories } from '@/hooks/use-categories'
import { useUIStore } from '@/stores/ui-store'
import { deleteCategory, getCategoryTransactionCounts } from '@/services/category-service'
import type { Category } from '@/types'

export function CategoryList() {
  const { categories, isLoading } = useCategories()
  const activeAccountId = useUIStore((s) => s.activeAccountId)

  const [counts, setCounts] = useState<Map<string, number>>(new Map())
  const [countsLoading, setCountsLoading] = useState(true)

  // Dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | undefined>(undefined)

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (!activeAccountId) return
    let cancelled = false
    setCountsLoading(true)
    getCategoryTransactionCounts(activeAccountId)
      .then((result) => {
        if (!cancelled) {
          setCounts(result)
          setCountsLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) setCountsLoading(false)
      })
    return () => { cancelled = true }
  }, [categories, activeAccountId])

  const handleAdd = () => {
    setEditingCategory(undefined)
    setFormOpen(true)
  }

  const handleEdit = (category: Category) => {
    setEditingCategory(category)
    setFormOpen(true)
  }

  const handleDeleteRequest = (category: Category) => {
    if (category.isDefault) {
      toast.warning('Default categories cannot be deleted')
      return
    }
    setDeleteTarget(category)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteCategory(deleteTarget.id)
      toast.success(`Deleted "${deleteTarget.name}"`)
    } catch {
      toast.error('Failed to delete category')
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Categories</h2>
        <Button size="sm" onClick={handleAdd}>
          <Plus className="size-4" />
          Add Category
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((category) => {
          const Icon = resolveIcon(category.icon)
          const txnCount = counts.get(category.id) ?? 0

          return (
            <Card
              key={category.id}
              className="group relative flex-row items-center gap-3 overflow-hidden px-4 py-3"
              style={{ borderLeftWidth: 4, borderLeftColor: category.color }}
            >
              <div
                className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${category.color}18`, color: category.color }}
              >
                <Icon className="size-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{category.name}</p>
                <p className="text-xs text-muted-foreground">
                  {countsLoading
                    ? '...'
                    : txnCount === 1
                      ? '1 transaction'
                      : `${txnCount} transactions`}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleEdit(category)}
                  title="Edit category"
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleDeleteRequest(category)}
                  title="Delete category"
                >
                  <Trash2 className="size-3.5 text-destructive" />
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      {categories.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
          <p className="text-sm text-muted-foreground">No categories yet.</p>
          <Button variant="link" size="sm" className="mt-1" onClick={handleAdd}>
            Create your first category
          </Button>
        </div>
      )}

      {/* Category Form Dialog */}
      <CategoryForm
        category={editingCategory}
        open={formOpen}
        onOpenChange={setFormOpen}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{deleteTarget?.name}&rdquo;?
              Transactions assigned to this category will become uncategorized.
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
