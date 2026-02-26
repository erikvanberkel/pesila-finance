import { useEffect, useState } from 'react'
import { ChevronUp, ChevronDown, GripVertical } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useRules } from '@/hooks/use-rules'
import { reorderRules } from '@/services/rule-service'
import type { CategorizationRule } from '@/types'

interface RulePriorityManagerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RulePriorityManager({ open, onOpenChange }: RulePriorityManagerProps) {
  const { rules } = useRules()
  const [orderedRules, setOrderedRules] = useState<CategorizationRule[]>([])
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setOrderedRules([...rules])
    }
  }, [open, rules])

  const moveUp = (index: number) => {
    if (index === 0) return
    setOrderedRules((prev) => {
      const next = [...prev]
      const temp = next[index - 1]
      next[index - 1] = next[index]
      next[index] = temp
      return next
    })
  }

  const moveDown = (index: number) => {
    if (index === orderedRules.length - 1) return
    setOrderedRules((prev) => {
      const next = [...prev]
      const temp = next[index + 1]
      next[index + 1] = next[index]
      next[index] = temp
      return next
    })
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const orderedIds = orderedRules.map((r) => r.id)
      await reorderRules(orderedIds)
      toast.success('Rule priority updated')
      onOpenChange(false)
    } catch {
      toast.error('Failed to update rule priority')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Rule Priority</DialogTitle>
          <DialogDescription>
            Rules are evaluated in order from top to bottom. The first matching rule wins.
          </DialogDescription>
        </DialogHeader>

        {orderedRules.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No rules to reorder.
          </div>
        ) : (
          <div className="max-h-80 space-y-1 overflow-y-auto">
            {orderedRules.map((rule, index) => (
              <div
                key={rule.id}
                className="flex items-center gap-2 rounded-md border px-3 py-2"
              >
                <GripVertical className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground w-6 text-center">
                  {index + 1}
                </span>
                <span className="flex-1 truncate text-sm">{rule.name}</span>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => moveUp(index)}
                    disabled={index === 0}
                    aria-label={`Move ${rule.name} up`}
                  >
                    <ChevronUp className="size-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => moveDown(index)}
                    disabled={index === orderedRules.length - 1}
                    aria-label={`Move ${rule.name} down`}
                  >
                    <ChevronDown className="size-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving || orderedRules.length === 0}
          >
            {isSaving ? 'Saving...' : 'Save Order'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
