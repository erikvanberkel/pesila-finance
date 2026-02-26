import { Loader2, Wand2 } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { CategoryList } from '@/components/categories/category-list'
import { RuleList } from '@/components/rules/rule-list'
import { useCategorization } from '@/hooks/use-categorization'
import { toast } from 'sonner'

export function CategoriesPage() {
  const { applyRules, isApplying } = useCategorization()

  const handleApplyRules = async () => {
    const result = await applyRules()
    if (result.categorized > 0) {
      toast.success(
        `Categorized ${result.categorized} of ${result.total} uncategorized transactions`
      )
    } else if (result.total === 0) {
      toast.info('No uncategorized transactions found')
    } else {
      toast.info('No transactions matched any rules')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Categories & Rules</h2>
          <p className="text-muted-foreground">
            Manage categories and auto-categorization rules.
          </p>
        </div>
        <Button onClick={handleApplyRules} disabled={isApplying} variant="outline">
          {isApplying ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Apply Rules
        </Button>
      </div>

      <Tabs defaultValue="categories">
        <TabsList>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
        </TabsList>
        <TabsContent value="categories" className="mt-6">
          <CategoryList />
        </TabsContent>
        <TabsContent value="rules" className="mt-6">
          <RuleList />
        </TabsContent>
      </Tabs>
    </div>
  )
}
