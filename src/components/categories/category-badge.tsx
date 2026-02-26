import type { Category } from '@/types'
import { cn } from '@/lib/utils'

interface CategoryBadgeProps {
  category: Category | null
  className?: string
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  if (!category) {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
          'bg-muted text-muted-foreground',
          className,
        )}
      >
        Uncategorized
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        className,
      )}
      style={{
        backgroundColor: `${category.color}18`,
        color: category.color,
      }}
    >
      {category.name}
    </span>
  )
}
