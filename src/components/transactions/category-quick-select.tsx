import { XCircle } from 'lucide-react'
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command'
import { useCategories } from '@/hooks/use-categories'

interface CategoryQuickSelectProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (categoryId: string) => void
}

export function CategoryQuickSelect({
  open,
  onOpenChange,
  onSelect,
}: CategoryQuickSelectProps) {
  const { categories } = useCategories()

  const handleSelect = (categoryId: string) => {
    onSelect(categoryId)
    onOpenChange(false)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Select Category"
      description="Search for a category to assign."
    >
      <CommandInput placeholder="Search categories..." />
      <CommandList>
        <CommandEmpty>No categories found.</CommandEmpty>
        <CommandGroup heading="Categories">
          {categories.map((category) => (
            <CommandItem
              key={category.id}
              value={category.name}
              onSelect={() => handleSelect(category.id)}
            >
              <span
                className="size-3 shrink-0 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span>{category.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup>
          <CommandItem
            value="__remove_category__"
            onSelect={() => handleSelect('')}
          >
            <XCircle className="text-muted-foreground" />
            <span className="text-muted-foreground">Remove Category</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
