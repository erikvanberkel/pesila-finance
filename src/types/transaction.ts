import type { TransactionType } from './enums'

export interface SplitPart {
  categoryId: string
  amount: number
  note: string
}

export interface Transaction {
  id: string
  date: Date
  description: string
  merchant: string
  amount: number
  type: TransactionType
  categoryId: string | null
  accountId: string | null
  notes: string
  offsetAccount: string
  paymentReference: string
  tags: string[]
  importId: string | null
  importHash: string
  isManual: boolean
  splitParts: SplitPart[]
  createdAt: Date
  updatedAt: Date
}
