import { v4 as uuidv4 } from 'uuid'
import { db } from './index'
import { DEFAULT_CATEGORIES } from '@/lib/constants'

export async function seedDatabase() {
  const count = await db.categories.count()
  if (count > 0) return

  const categories = DEFAULT_CATEGORIES.map((cat, index) => ({
    id: uuidv4(),
    name: cat.name,
    icon: cat.icon,
    color: cat.color,
    parentId: null,
    isDefault: true,
    sortOrder: index,
    createdAt: new Date(),
  }))

  await db.categories.bulkAdd(categories)
}
