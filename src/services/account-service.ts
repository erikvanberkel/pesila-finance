import { v4 as uuidv4 } from 'uuid'
import { db } from '@/db'
import type { Account } from '@/types'

export async function createAccount(
  data: Omit<Account, 'id' | 'createdAt'>
): Promise<string> {
  const id = uuidv4()
  const account: Account = {
    ...data,
    id,
    createdAt: new Date(),
  }
  await db.accounts.add(account)
  return id
}

export async function updateAccount(
  id: string,
  updates: Partial<Omit<Account, 'id' | 'createdAt'>>
): Promise<void> {
  await db.accounts.update(id, updates)
}

export async function deleteAccount(id: string): Promise<void> {
  await db.accounts.delete(id)
}

export async function getAccount(id: string): Promise<Account | undefined> {
  return db.accounts.get(id)
}

export async function getAllAccounts(): Promise<Account[]> {
  return db.accounts.toArray()
}
