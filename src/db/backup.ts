import { format } from 'date-fns'
import { db } from './index'
import { triggerDownload } from '@/lib/download'
import type { Transaction } from '@/types/transaction'
import type { Category } from '@/types/category'
import type { CategorizationRule } from '@/types/rule'
import type { Account } from '@/types/account'
import type { ImportProfile } from '@/types/import-profile'

interface BackupData {
  version: 1
  exportedAt: string
  transactions: Transaction[]
  categories: Category[]
  rules: CategorizationRule[]
  accounts: Account[]
  importProfiles: ImportProfile[]
}

const DATE_FIELDS: Record<string, string[]> = {
  transactions: ['date', 'createdAt', 'updatedAt'],
  categories: ['createdAt'],
  rules: ['createdAt', 'updatedAt'],
  accounts: ['createdAt'],
  importProfiles: ['createdAt', 'updatedAt'],
}

function reviveDates<T>(items: T[], fields: string[]): T[] {
  return items.map((item) => {
    const copy = { ...item } as Record<string, unknown>
    for (const field of fields) {
      if (copy[field] instanceof Date) continue
      if (typeof copy[field] === 'string') {
        copy[field] = new Date(copy[field] as string)
      }
    }
    return copy as T
  })
}

export async function exportDatabase(): Promise<void> {
  const [transactions, categories, rules, accounts, importProfiles] =
    await Promise.all([
      db.transactions.toArray(),
      db.categories.toArray(),
      db.rules.toArray(),
      db.accounts.toArray(),
      db.importProfiles.toArray(),
    ])

  const backup: BackupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    transactions,
    categories,
    rules,
    accounts,
    importProfiles,
  }

  const json = JSON.stringify(backup, null, 2)
  const filename = `pesila-finance-backup-${format(new Date(), 'yyyy-MM-dd')}.json`
  triggerDownload(json, filename, 'application/json')
}

export async function importDatabase(file: File): Promise<void> {
  const text = await file.text()
  const data = JSON.parse(text)

  if (!validateBackup(data)) {
    throw new Error('Invalid backup file format')
  }

  await db.transaction(
    'rw',
    [db.transactions, db.categories, db.rules, db.accounts, db.importProfiles],
    async () => {
      await Promise.all([
        db.transactions.clear(),
        db.categories.clear(),
        db.rules.clear(),
        db.accounts.clear(),
        db.importProfiles.clear(),
      ])

      await Promise.all([
        db.transactions.bulkAdd(
          reviveDates(data.transactions, DATE_FIELDS.transactions),
        ),
        db.categories.bulkAdd(
          reviveDates(data.categories, DATE_FIELDS.categories),
        ),
        db.rules.bulkAdd(reviveDates(data.rules, DATE_FIELDS.rules)),
        db.accounts.bulkAdd(
          reviveDates(data.accounts, DATE_FIELDS.accounts),
        ),
        db.importProfiles.bulkAdd(
          reviveDates(data.importProfiles, DATE_FIELDS.importProfiles),
        ),
      ])
    },
  )
}

function validateBackup(data: unknown): data is BackupData {
  if (typeof data !== 'object' || data === null) return false
  const obj = data as Record<string, unknown>
  return (
    obj.version === 1 &&
    Array.isArray(obj.transactions) &&
    Array.isArray(obj.categories) &&
    Array.isArray(obj.rules) &&
    Array.isArray(obj.accounts) &&
    Array.isArray(obj.importProfiles)
  )
}
