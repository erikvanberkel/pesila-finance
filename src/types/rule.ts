import type { RuleField, RuleMatchType } from './enums'

export interface CategorizationRule {
  id: string
  name: string
  field: RuleField
  matchType: RuleMatchType
  pattern: string
  categoryId: string
  accountId: string
  amountMin: number | null
  amountMax: number | null
  priority: number
  isEnabled: boolean
  matchCount: number
  createdAt: Date
  updatedAt: Date
}
