import { v4 as uuidv4 } from 'uuid'
import { db } from '@/db'
import type { Account } from '@/types'
import type { CategoryPreset } from '@/lib/constants'
import { CATEGORY_PRESETS } from '@/lib/constants'

export async function createAccountWithCategories(
  data: Omit<Account, 'id' | 'createdAt'>,
  preset: CategoryPreset
): Promise<string> {
  const accountId = uuidv4()
  const now = new Date()
  const account: Account = { ...data, id: accountId, createdAt: now }

  await db.transaction('rw', db.accounts, db.categories, async () => {
    await db.accounts.add(account)

    if (preset !== 'none') {
      const presetCategories = CATEGORY_PRESETS[preset]
      const categories = presetCategories.map((cat, index) => ({
        id: uuidv4(),
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        parentId: null,
        accountId,
        isDefault: true,
        sortOrder: index,
        createdAt: now,
      }))
      await db.categories.bulkAdd(categories)
    }
  })

  return accountId
}

export async function updateAccount(
  id: string,
  updates: Partial<Omit<Account, 'id' | 'createdAt'>>
): Promise<void> {
  await db.accounts.update(id, updates)
}

export async function deleteAccount(id: string): Promise<void> {
  await db.transaction('rw', db.accounts, db.categories, db.rules, db.transactions, async () => {
    await db.transactions.where('accountId').equals(id).delete()
    await db.categories.where('accountId').equals(id).delete()
    await db.rules.where('accountId').equals(id).delete()
    await db.accounts.delete(id)
  })
}

export async function getAccount(id: string): Promise<Account | undefined> {
  return db.accounts.get(id)
}

export async function getAllAccounts(): Promise<Account[]> {
  return db.accounts.toArray()
}
