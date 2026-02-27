import { create } from 'zustand'
import type { ColumnMapping } from '@/types'
import type { NormalizedTransaction } from '@/services/csv-parser'

export type ImportStep = 'upload' | 'configure' | 'map' | 'preview' | 'import'

interface ImportState {
  step: ImportStep
  setStep: (step: ImportStep) => void

  // Step 1: Upload
  file: File | null
  rawHeaders: string[]
  rawRows: string[][]
  detectedDelimiter: string
  setFileData: (file: File, headers: string[], rows: string[][], delimiter: string) => void

  // Step 2: Configure
  delimiter: string
  skipRows: number
  setDelimiter: (d: string) => void
  setSkipRows: (n: number) => void

  // Step 3: Map Columns
  columnMapping: ColumnMapping
  dateFormat: string
  amountStyle: 'single' | 'dual' | 'sign'
  debitIsNegative: boolean
  expenseIndicator: string
  setColumnMapping: (mapping: Partial<ColumnMapping>) => void
  setDateFormat: (format: string) => void
  setAmountStyle: (style: 'single' | 'dual' | 'sign') => void
  setDebitIsNegative: (value: boolean) => void
  setExpenseIndicator: (value: string) => void

  // Step 4: Preview
  parsedTransactions: NormalizedTransaction[]
  duplicateIndices: Set<number>
  excludedIndices: Set<number>
  hashes: string[]
  setParsedTransactions: (txns: NormalizedTransaction[]) => void
  setDuplicateIndices: (indices: Set<number>) => void
  setHashes: (hashes: string[]) => void
  toggleExcluded: (index: number) => void
  setAllExcluded: (indices: Set<number>) => void

  // Step 5: Import results
  importedCount: number
  duplicateCount: number
  errorCount: number
  setImportResults: (imported: number, duplicates: number, errors: number) => void

  // Profile & Account
  selectedProfileId: string | null
  setSelectedProfileId: (id: string | null) => void
  selectedAccountId: string | null
  setSelectedAccountId: (id: string | null) => void

  reset: () => void
}

const defaultColumnMapping: ColumnMapping = {
  date: null,
  description: null,
  amount: null,
  debit: null,
  credit: null,
  category: null,
  merchant: null,
  notes: null,
  offsetAccount: null,
  paymentReference: null,
  signIndicator: null,
}

const initialState = {
  step: 'upload' as ImportStep,
  file: null as File | null,
  rawHeaders: [] as string[],
  rawRows: [] as string[][],
  detectedDelimiter: ',',
  delimiter: '',
  skipRows: 0,
  columnMapping: { ...defaultColumnMapping },
  dateFormat: 'MM/dd/yyyy',
  amountStyle: 'single' as const,
  debitIsNegative: true,
  expenseIndicator: '',
  parsedTransactions: [] as NormalizedTransaction[],
  duplicateIndices: new Set<number>(),
  excludedIndices: new Set<number>(),
  hashes: [] as string[],
  importedCount: 0,
  duplicateCount: 0,
  errorCount: 0,
  selectedProfileId: null as string | null,
  selectedAccountId: null as string | null,
}

export const useImportStore = create<ImportState>()((set) => ({
  ...initialState,

  setStep: (step) => set({ step }),

  setFileData: (file, rawHeaders, rawRows, detectedDelimiter) =>
    set({ file, rawHeaders, rawRows, detectedDelimiter, delimiter: detectedDelimiter }),

  setDelimiter: (delimiter) => set({ delimiter }),
  setSkipRows: (skipRows) => set({ skipRows }),

  setColumnMapping: (mapping) =>
    set((state) => ({
      columnMapping: { ...state.columnMapping, ...mapping },
    })),
  setDateFormat: (dateFormat) => set({ dateFormat }),
  setAmountStyle: (amountStyle) => set({ amountStyle }),
  setDebitIsNegative: (debitIsNegative) => set({ debitIsNegative }),
  setExpenseIndicator: (expenseIndicator) => set({ expenseIndicator }),

  setParsedTransactions: (parsedTransactions) => set({ parsedTransactions }),
  setDuplicateIndices: (duplicateIndices) => set({ duplicateIndices }),
  setHashes: (hashes) => set({ hashes }),
  toggleExcluded: (index) =>
    set((state) => {
      const next = new Set(state.excludedIndices)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return { excludedIndices: next }
    }),
  setAllExcluded: (excludedIndices) => set({ excludedIndices }),

  setImportResults: (importedCount, duplicateCount, errorCount) =>
    set({ importedCount, duplicateCount, errorCount }),

  setSelectedProfileId: (selectedProfileId) => set({ selectedProfileId }),
  setSelectedAccountId: (selectedAccountId) => set({ selectedAccountId }),

  reset: () => set({ ...initialState, duplicateIndices: new Set(), excludedIndices: new Set() }),
}))
