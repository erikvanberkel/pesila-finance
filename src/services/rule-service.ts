import { v4 as uuidv4 } from 'uuid'
import { db } from '@/db'
import type { CategorizationRule } from '@/types'

export async function createRule(
  data: Omit<CategorizationRule, 'id' | 'createdAt' | 'updatedAt' | 'matchCount' | 'priority'>
): Promise<string> {
  const id = uuidv4()
  const now = new Date()

  const maxPriority = await db.rules
    .where('accountId')
    .equals(data.accountId)
    .sortBy('priority')
    .then((rules) => rules.at(-1)?.priority ?? -1)

  const rule: CategorizationRule = {
    ...data,
    id,
    priority: maxPriority + 1,
    matchCount: 0,
    createdAt: now,
    updatedAt: now,
  }
  await db.rules.add(rule)
  return id
}

export async function updateRule(
  id: string,
  updates: Partial<Omit<CategorizationRule, 'id' | 'createdAt'>>
): Promise<void> {
  await db.rules.update(id, {
    ...updates,
    updatedAt: new Date(),
  })
}

export async function deleteRule(id: string): Promise<void> {
  await db.rules.delete(id)
}

export async function getRule(id: string): Promise<CategorizationRule | undefined> {
  return db.rules.get(id)
}

export async function getRulesForAccount(accountId: string): Promise<CategorizationRule[]> {
  return db.rules.where('accountId').equals(accountId).sortBy('priority')
}

export async function reorderRules(orderedIds: string[]): Promise<void> {
  await db.transaction('rw', db.rules, async () => {
    for (let i = 0; i < orderedIds.length; i++) {
      await db.rules.update(orderedIds[i], {
        priority: i,
        updatedAt: new Date(),
      })
    }
  })
}
