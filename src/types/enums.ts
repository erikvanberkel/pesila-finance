export const TransactionType = {
  INCOME: 'income',
  EXPENSE: 'expense',
  TRANSFER: 'transfer',
} as const
export type TransactionType = (typeof TransactionType)[keyof typeof TransactionType]

export const RuleMatchType = {
  CONTAINS: 'contains',
  STARTS_WITH: 'starts_with',
  ENDS_WITH: 'ends_with',
  EXACT: 'exact',
  REGEX: 'regex',
} as const
export type RuleMatchType = (typeof RuleMatchType)[keyof typeof RuleMatchType]

export const RuleField = {
  DESCRIPTION: 'description',
  MERCHANT: 'merchant',
} as const
export type RuleField = (typeof RuleField)[keyof typeof RuleField]
