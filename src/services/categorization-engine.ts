import { db } from '@/db'
import { RuleField, RuleMatchType } from '@/types'
import type { CategorizationRule, Transaction } from '@/types'

export function matchRule(rule: CategorizationRule, transaction: Transaction): boolean {
  if (rule.amountMin !== null && transaction.amount < rule.amountMin) return false
  if (rule.amountMax !== null && transaction.amount > rule.amountMax) return false

  const fieldValue =
    rule.field === RuleField.DESCRIPTION
      ? transaction.description
      : transaction.merchant

  const value = fieldValue.toLowerCase()
  const pattern = rule.pattern.toLowerCase()

  switch (rule.matchType) {
    case RuleMatchType.CONTAINS:
      return value.includes(pattern)
    case RuleMatchType.STARTS_WITH:
      return value.startsWith(pattern)
    case RuleMatchType.ENDS_WITH:
      return value.endsWith(pattern)
    case RuleMatchType.EXACT:
      return value === pattern
    case RuleMatchType.REGEX:
      try {
        return new RegExp(rule.pattern, 'i').test(fieldValue)
      } catch {
        return false
      }
    default:
      return false
  }
}

export function findMatchingRule(
  rules: CategorizationRule[],
  transaction: Transaction
): CategorizationRule | null {
  for (const rule of rules) {
    if (matchRule(rule, transaction)) {
      return rule
    }
  }
  return null
}

export async function applyRulesToTransactions(
  accountId: string,
  transactionIds?: string[]
): Promise<{ categorized: number; total: number }> {
  const allRules = await db.rules.where('accountId').equals(accountId).sortBy('priority')
  const enabledRules = allRules.filter((r) => r.isEnabled)

  if (enabledRules.length === 0) {
    return { categorized: 0, total: 0 }
  }

  // Build set of valid category IDs to detect orphaned references
  const validCategoryIds = new Set(
    (await db.categories.where('accountId').equals(accountId).toArray()).map((c) => c.id)
  )

  const isUncategorized = (t: Transaction) =>
    t.categoryId === null || !validCategoryIds.has(t.categoryId)

  let uncategorized: Transaction[]
  if (transactionIds && transactionIds.length > 0) {
    uncategorized = await db.transactions.bulkGet(transactionIds).then(
      (txns) => txns.filter((t): t is Transaction => t !== undefined && isUncategorized(t))
    )
  } else {
    uncategorized = await db.transactions
      .where('accountId')
      .equals(accountId)
      .filter((t) => isUncategorized(t))
      .toArray()
  }

  const total = uncategorized.length
  if (total === 0) {
    return { categorized: 0, total: 0 }
  }

  const updates: Array<{ id: string; categoryId: string }> = []
  const ruleMatchCounts = new Map<string, number>()

  for (const txn of uncategorized) {
    const rule = findMatchingRule(enabledRules, txn)
    if (rule) {
      updates.push({ id: txn.id, categoryId: rule.categoryId })
      ruleMatchCounts.set(rule.id, (ruleMatchCounts.get(rule.id) ?? 0) + 1)
    }
  }

  await db.transaction('rw', db.transactions, db.rules, async () => {
    for (const { id, categoryId } of updates) {
      await db.transactions.update(id, { categoryId, updatedAt: new Date() })
    }

    for (const [ruleId, count] of ruleMatchCounts) {
      const rule = await db.rules.get(ruleId)
      if (rule) {
        await db.rules.update(ruleId, {
          matchCount: rule.matchCount + count,
          updatedAt: new Date(),
        })
      }
    }
  })

  return { categorized: updates.length, total }
}
