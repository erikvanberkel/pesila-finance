import Dexie, { type EntityTable } from 'dexie'
import type { Transaction } from '@/types/transaction'
import type { Category } from '@/types/category'
import type { CategorizationRule } from '@/types/rule'
import type { Account } from '@/types/account'
import type { ImportProfile } from '@/types/import-profile'

class PesilaFinanceDB extends Dexie {
  transactions!: EntityTable<Transaction, 'id'>
  categories!: EntityTable<Category, 'id'>
  rules!: EntityTable<CategorizationRule, 'id'>
  accounts!: EntityTable<Account, 'id'>
  importProfiles!: EntityTable<ImportProfile, 'id'>

  constructor() {
    super('pesila-finance')

    this.version(1).stores({
      transactions:
        'id, date, description, merchant, amount, categoryId, accountId, type, importHash, importId, [date+type], [categoryId+date]',
      categories: 'id, name, parentId, accountId, sortOrder',
      rules: 'id, categoryId, accountId, priority, isEnabled',
      accounts: 'id, name, importProfileId',
      importProfiles: 'id, name, institution',
    })
  }
}

export const db = new PesilaFinanceDB()
