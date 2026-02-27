import Papa from 'papaparse'
import { parse, isValid } from 'date-fns'
import { TransactionType } from '@/types'
import type { ColumnMapping } from '@/types'

export interface ParsedCSVResult {
  headers: string[]
  rows: string[][]
  totalRows: number
  detectedDelimiter: string
}

export interface NormalizedTransaction {
  date: Date
  description: string
  merchant: string
  amount: number
  signedAmount: number
  type: TransactionType
  notes: string
  offsetAccount: string
  paymentReference: string
}

export function parseCSVFile(
  file: File,
  options?: { delimiter?: string; skipRows?: number }
): Promise<ParsedCSVResult> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      delimiter: options?.delimiter || '',
      skipEmptyLines: true,
      complete(results) {
        const allRows = results.data as string[][]
        const skipRows = options?.skipRows ?? 0
        const afterSkip = allRows.slice(skipRows)

        if (afterSkip.length < 2) {
          reject(new Error('CSV file must contain at least a header row and one data row'))
          return
        }

        const headers = afterSkip[0]
        const rows = afterSkip.slice(1).filter((row) => row.some((cell) => cell.trim() !== ''))

        resolve({
          headers,
          rows,
          totalRows: rows.length,
          detectedDelimiter: results.meta.delimiter,
        })
      },
      error(error) {
        reject(error)
      },
    })
  })
}

export function normalizeAmount(raw: string): number {
  if (!raw || raw.trim() === '') return NaN

  let cleaned = raw.trim()

  const isNegative = cleaned.startsWith('(') && cleaned.endsWith(')')
  if (isNegative) {
    cleaned = cleaned.slice(1, -1)
  }

  cleaned = cleaned.replace(/[^0-9.,\-]/g, '')

  if (cleaned.startsWith('-')) {
    cleaned = cleaned.slice(1)
    if (!isNegative) {
      cleaned = '-' + cleaned
    }
  } else if (isNegative) {
    cleaned = '-' + cleaned
  }

  const lastComma = cleaned.lastIndexOf(',')
  const lastDot = cleaned.lastIndexOf('.')

  if (lastComma > lastDot && lastComma !== -1) {
    // European format: 1.234,56
    cleaned = cleaned.replace(/\./g, '').replace(',', '.')
  } else if (lastDot > lastComma && lastComma !== -1) {
    // US format: 1,234.56
    cleaned = cleaned.replace(/,/g, '')
  } else if (lastComma !== -1 && lastDot === -1) {
    // Only commas — could be decimal (3,50) or thousands (1,000)
    const parts = cleaned.split(',')
    if (parts.length === 2 && parts[1].length <= 2) {
      cleaned = cleaned.replace(',', '.')
    } else {
      cleaned = cleaned.replace(/,/g, '')
    }
  }

  const result = parseFloat(cleaned)
  return isNaN(result) ? NaN : result
}

export function resolveAmount(
  row: string[],
  mapping: ColumnMapping,
  amountStyle: 'single' | 'dual' | 'sign',
  debitIsNegative: boolean,
  expenseIndicator?: string
): { amount: number; type: TransactionType; signedAmount: number } {
  if (amountStyle === 'single') {
    const rawAmount = mapping.amount !== null ? row[mapping.amount] : ''
    const amount = normalizeAmount(rawAmount)
    return {
      amount: Math.abs(amount),
      type: amount < 0 ? TransactionType.EXPENSE : TransactionType.INCOME,
      signedAmount: amount,
    }
  }

  if (amountStyle === 'sign') {
    const rawAmount = mapping.amount !== null ? row[mapping.amount] : ''
    const amount = normalizeAmount(rawAmount)
    const signValue = mapping.signIndicator !== null ? row[mapping.signIndicator]?.trim() : ''
    const isExpense = expenseIndicator
      ? signValue.toLowerCase() === expenseIndicator.trim().toLowerCase()
      : false
    return {
      amount: Math.abs(amount),
      type: isExpense ? TransactionType.EXPENSE : TransactionType.INCOME,
      signedAmount: isExpense ? -Math.abs(amount) : Math.abs(amount),
    }
  }

  // Dual column mode
  const rawDebit = mapping.debit !== null ? row[mapping.debit] : ''
  const rawCredit = mapping.credit !== null ? row[mapping.credit] : ''
  const debit = normalizeAmount(rawDebit)
  const credit = normalizeAmount(rawCredit)

  if (!isNaN(debit) && debit !== 0) {
    const amount = Math.abs(debit)
    return {
      amount,
      type: debitIsNegative ? TransactionType.EXPENSE : TransactionType.EXPENSE,
      signedAmount: -amount,
    }
  }

  if (!isNaN(credit) && credit !== 0) {
    return {
      amount: Math.abs(credit),
      type: TransactionType.INCOME,
      signedAmount: Math.abs(credit),
    }
  }

  return { amount: 0, type: TransactionType.EXPENSE, signedAmount: 0 }
}

export function parseTransactionDate(raw: string, dateFormat: string): Date {
  const trimmed = raw.trim()
  const parsed = parse(trimmed, dateFormat, new Date())
  if (!isValid(parsed)) {
    throw new Error(`Invalid date "${trimmed}" for format "${dateFormat}"`)
  }
  return parsed
}

export function mapRowToTransaction(
  row: string[],
  mapping: ColumnMapping,
  dateFormat: string,
  amountStyle: 'single' | 'dual' | 'sign',
  debitIsNegative: boolean,
  expenseIndicator?: string
): NormalizedTransaction {
  const rawDate = mapping.date !== null ? row[mapping.date] : ''
  const date = parseTransactionDate(rawDate, dateFormat)

  const { amount, type, signedAmount } = resolveAmount(row, mapping, amountStyle, debitIsNegative, expenseIndicator)

  const description = mapping.description !== null ? row[mapping.description]?.trim() ?? '' : ''
  const merchant = mapping.merchant !== null ? row[mapping.merchant]?.trim() ?? '' : ''
  const notes = mapping.notes !== null ? row[mapping.notes]?.trim() ?? '' : ''
  const offsetAccount = mapping.offsetAccount !== null ? row[mapping.offsetAccount]?.trim() ?? '' : ''
  const paymentReference = mapping.paymentReference !== null ? row[mapping.paymentReference]?.trim() ?? '' : ''

  return { date, description, merchant, amount, signedAmount, type, notes, offsetAccount, paymentReference }
}
