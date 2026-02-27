import { v4 as uuidv4 } from 'uuid'
import { db } from '@/db'
import type { Category } from '@/types'

export async function createCategory(
  data: Omit<Category, 'id' | 'createdAt'>
): Promise<string> {
  const id = uuidv4()
  const category: Category = {
    ...data,
    id,
    createdAt: new Date(),
  }
  await db.categories.add(category)
  return id
}

export async function updateCategory(
  id: string,
  updates: Partial<Omit<Category, 'id' | 'createdAt'>>
): Promise<void> {
  await db.categories.update(id, updates)
}

export async function deleteCategory(id: string): Promise<void> {
  await db.transaction('rw', db.categories, db.transactions, async () => {
    await db.transactions
      .where('categoryId')
      .equals(id)
      .modify({ categoryId: null })
    await db.categories.delete(id)
  })
}

export async function getCategory(id: string): Promise<Category | undefined> {
  return db.categories.get(id)
}

export async function getAllCategories(): Promise<Category[]> {
  return db.categories.orderBy('sortOrder').toArray()
}

export async function getCategoryTransactionCounts(accountId: string): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  await db.transactions.where('accountId').equals(accountId).each((txn) => {
    if (txn.categoryId) {
      counts.set(txn.categoryId, (counts.get(txn.categoryId) ?? 0) + 1)
    }
  })
  return counts
}
