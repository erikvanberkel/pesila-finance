import { v4 as uuidv4 } from 'uuid'
import { db } from '@/db'
import type { Transaction } from '@/types'

export async function createTransaction(
  data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = uuidv4()
  const now = new Date()
  const transaction: Transaction = {
    ...data,
    id,
    createdAt: now,
    updatedAt: now,
  }
  await db.transactions.add(transaction)
  return id
}

export async function bulkCreateTransactions(
  transactions: Array<Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<number> {
  const now = new Date()
  const mapped: Transaction[] = transactions.map((t) => ({
    ...t,
    id: uuidv4(),
    createdAt: now,
    updatedAt: now,
  }))
  await db.transactions.bulkAdd(mapped)
  return mapped.length
}

export async function updateTransaction(
  id: string,
  updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>
): Promise<void> {
  await db.transactions.update(id, {
    ...updates,
    updatedAt: new Date(),
  })
}

export async function deleteTransaction(id: string): Promise<void> {
  await db.transactions.delete(id)
}

export async function deleteTransactions(ids: string[]): Promise<void> {
  await db.transactions.bulkDelete(ids)
}

export async function getTransaction(id: string): Promise<Transaction | undefined> {
  return db.transactions.get(id)
}
