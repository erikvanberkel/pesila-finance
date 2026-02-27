export interface ColumnMapping {
  date: number | null
  description: number | null
  amount: number | null
  debit: number | null
  credit: number | null
  category: number | null
  merchant: number | null
  notes: number | null
  offsetAccount: number | null
  paymentReference: number | null
  signIndicator: number | null
}

export interface ImportProfile {
  id: string
  name: string
  institution: string
  columnMapping: ColumnMapping
  dateFormat: string
  delimiter: string
  skipRows: number
  amountStyle: 'single' | 'dual' | 'sign'
  debitIsNegative: boolean
  expenseIndicator: string
  createdAt: Date
  updatedAt: Date
}
