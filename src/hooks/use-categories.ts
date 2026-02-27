import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db'
import { useUIStore } from '@/stores/ui-store'

export function useCategories() {
  const activeAccountId = useUIStore((s) => s.activeAccountId)
  const categories = useLiveQuery(
    () => {
      if (!activeAccountId) return Promise.resolve([])
      return db.categories.where('accountId').equals(activeAccountId).sortBy('name')
    },
    [activeAccountId]
  )
  return { categories: categories ?? [], isLoading: categories === undefined }
}

export function useCategory(id: string) {
  return useLiveQuery(() => db.categories.get(id), [id])
}
