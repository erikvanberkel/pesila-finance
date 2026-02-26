import { Tags } from 'lucide-react'

export function CategoriesPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted-foreground">
      <Tags className="h-12 w-12" />
      <h2 className="text-xl font-semibold">Categories</h2>
      <p className="text-sm">Manage categories and rules here.</p>
    </div>
  )
}
