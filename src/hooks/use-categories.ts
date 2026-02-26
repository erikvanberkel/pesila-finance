import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db'

export function useCategories() {
  const categories = useLiveQuery(() => db.categories.orderBy('sortOrder').toArray())
  return { categories: categories ?? [], isLoading: categories === undefined }
}

export function useCategory(id: string) {
  return useLiveQuery(() => db.categories.get(id), [id])
}
