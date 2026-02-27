import { useState } from 'react'
import { MoreHorizontal, Pencil, Plus, Trash2, FlaskConical, ArrowUpDown, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { useRules } from '@/hooks/use-rules'
import { useCategories } from '@/hooks/use-categories'
import { createRule, updateRule, deleteRule } from '@/services/rule-service'
import { RuleForm } from '@/components/rules/rule-form'
import { RuleTester } from '@/components/rules/rule-tester'
import { RulePriorityManager } from '@/components/rules/rule-priority-manager'
import { resolveIcon } from '@/components/categories/category-icon-picker'
import { RuleMatchType } from '@/types'
import type { CategorizationRule } from '@/types'

const MATCH_TYPE_LABELS: Record<RuleMatchType, string> = {
  [RuleMatchType.CONTAINS]: 'Contains',
  [RuleMatchType.STARTS_WITH]: 'Starts With',
  [RuleMatchType.ENDS_WITH]: 'Ends With',
  [RuleMatchType.EXACT]: 'Exact',
  [RuleMatchType.REGEX]: 'Regex',
}

export function RuleList() {
  const { rules, isLoading } = useRules()
  const { categories } = useCategories()

  // Form dialog
  const [formOpen, setFormOpen] = useState(false)
  const [editingRule, setEditingRule] = useState<CategorizationRule | undefined>()

  // Tester dialog
  const [testerOpen, setTesterOpen] = useState(false)
  const [testingRule, setTestingRule] = useState<CategorizationRule | null>(null)

  // Priority manager dialog
  const [priorityOpen, setPriorityOpen] = useState(false)

  // Delete dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingRule, setDeletingRule] = useState<CategorizationRule | null>(null)

  const getCategoryForRule = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)
  }

  const handleAdd = () => {
    setEditingRule(undefined)
    setFormOpen(true)
  }

  const handleEdit = (rule: CategorizationRule) => {
    setEditingRule(rule)
    setFormOpen(true)
  }

  const handleTest = (rule: CategorizationRule) => {
    setTestingRule(rule)
    setTesterOpen(true)
  }

  const handleCopy = async (rule: CategorizationRule) => {
    try {
      await createRule({
        name: `${rule.name} (copy)`,
        field: rule.field,
        matchType: rule.matchType,
        pattern: rule.pattern,
        categoryId: rule.categoryId,
        accountId: rule.accountId,
        amountMin: rule.amountMin,
        amountMax: rule.amountMax,
        isEnabled: rule.isEnabled,
      })
      toast.success('Rule copied')
    } catch {
      toast.error('Failed to copy rule')
    }
  }

  const handleDeleteConfirm = (rule: CategorizationRule) => {
    setDeletingRule(rule)
    setDeleteDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deletingRule) return
    try {
      await deleteRule(deletingRule.id)
      toast.success('Rule deleted')
    } catch {
      toast.error('Failed to delete rule')
    }
    setDeleteDialogOpen(false)
    setDeletingRule(null)
  }

  const handleToggleEnabled = async (rule: CategorizationRule, enabled: boolean) => {
    try {
      await updateRule(rule.id, { isEnabled: enabled })
      toast.success(enabled ? 'Rule enabled' : 'Rule disabled')
    } catch {
      toast.error('Failed to update rule')
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="mt-1 h-4 w-72" />
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Field</TableHead>
                <TableHead>Match Type</TableHead>
                <TableHead>Pattern</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Matches</TableHead>
                <TableHead className="w-16">Enabled</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-6" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="ml-auto h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-9 rounded-full" /></TableCell>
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
    <>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Categorization Rules</h3>
            <p className="text-sm text-muted-foreground">
              Automatically categorize transactions based on matching rules.
            </p>
          </div>
          <div className="flex gap-2">
            {rules.length > 1 && (
              <Button variant="outline" size="sm" onClick={() => setPriorityOpen(true)}>
                <ArrowUpDown className="size-4" />
                Reorder
              </Button>
            )}
            <Button size="sm" onClick={handleAdd}>
              <Plus className="size-4" />
              Add Rule
            </Button>
          </div>
        </div>

        {/* Table or Empty State */}
        {rules.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed py-12">
            <p className="text-sm text-muted-foreground">
              No categorization rules yet.
            </p>
            <Button variant="link" size="sm" onClick={handleAdd} className="mt-2">
              Create your first rule
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Field</TableHead>
                  <TableHead>Match Type</TableHead>
                  <TableHead>Pattern</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Matches</TableHead>
                  <TableHead className="w-16">Enabled</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((rule) => {
                  const category = getCategoryForRule(rule.categoryId)
                  return (
                    <TableRow key={rule.id}>
                      <TableCell className="text-muted-foreground">
                        {rule.priority + 1}
                      </TableCell>
                      <TableCell className="font-medium">{rule.name}</TableCell>
                      <TableCell className="capitalize">{rule.field}</TableCell>
                      <TableCell>{MATCH_TYPE_LABELS[rule.matchType]}</TableCell>
                      <TableCell>
                        <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                          {rule.pattern}
                        </code>
                      </TableCell>
                      <TableCell>
                        {category ? (() => {
                          const Icon = resolveIcon(category.icon)
                          return (
                            <Badge
                              variant="secondary"
                              style={{
                                backgroundColor: category.color + '20',
                                color: category.color,
                                borderColor: category.color + '40',
                              }}
                            >
                              <Icon className="size-3" />
                              {category.name}
                            </Badge>
                          )
                        })() : (
                          <span className="text-muted-foreground text-xs">Unknown</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {rule.matchCount}
                      </TableCell>
                      <TableCell>
                        <Switch
                          size="sm"
                          checked={rule.isEnabled}
                          onCheckedChange={(checked) => handleToggleEnabled(rule, checked)}
                        />
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              className="data-[state=open]:bg-muted"
                            >
                              <MoreHorizontal className="size-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(rule)}>
                              <Pencil />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleCopy(rule)}>
                              <Copy />
                              Copy
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleTest(rule)}>
                              <FlaskConical />
                              Test
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => handleDeleteConfirm(rule)}
                            >
                              <Trash2 />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <RuleForm
        rule={editingRule}
        open={formOpen}
        onOpenChange={setFormOpen}
      />

      <RuleTester
        rule={testingRule}
        open={testerOpen}
        onOpenChange={setTesterOpen}
      />

      <RulePriorityManager
        open={priorityOpen}
        onOpenChange={setPriorityOpen}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete rule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deletingRule?.name}&quot;?
              This action cannot be undone.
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
