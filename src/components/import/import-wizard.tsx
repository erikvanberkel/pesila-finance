import { useState, useMemo, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { ChevronLeft, ChevronRight, Loader2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useImportStore } from '@/stores/import-store'
import type { ImportStep } from '@/stores/import-store'
import { mapRowToTransaction } from '@/services/csv-parser'
import { detectDuplicates } from '@/services/duplicate-detector'
import { bulkCreateTransactions } from '@/services/transaction-service'
import { updateImportProfile } from '@/services/import-profile-service'
import { applyRulesToTransactions } from '@/services/categorization-engine'
import { db } from '@/db'
import { useAccounts } from '@/hooks/use-accounts'
import { CsvUploadZone } from './csv-upload-zone'
import { ImportProfileSelector } from './import-profile-selector'
import { ColumnMapper } from './column-mapper'
import { ImportPreviewTable } from './import-preview-table'
import { DuplicateReview } from './duplicate-review'
import { ImportSummary } from './import-summary'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const STEPS: { key: ImportStep; label: string }[] = [
  { key: 'upload', label: 'Upload' },
  { key: 'configure', label: 'Configure' },
  { key: 'map', label: 'Map Columns' },
  { key: 'preview', label: 'Preview' },
  { key: 'import', label: 'Complete' },
]

function StepIndicator({ currentStep }: { currentStep: ImportStep }) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep)

  return (
    <div className="flex items-center justify-center gap-1">
      {STEPS.map((step, i) => {
        const isCompleted = i < currentIndex
        const isCurrent = i === currentIndex

        return (
          <div key={step.key} className="flex items-center">
            {i > 0 && (
              <div
                className={cn(
                  'h-px w-6 sm:w-10',
                  i <= currentIndex ? 'bg-primary' : 'bg-border'
                )}
              />
            )}
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors',
                  isCompleted && 'bg-primary text-primary-foreground',
                  isCurrent && 'bg-primary text-primary-foreground ring-2 ring-primary/30',
                  !isCompleted && !isCurrent && 'bg-muted text-muted-foreground'
                )}
              >
                {i + 1}
              </div>
              <span
                className={cn(
                  'text-[10px] sm:text-xs',
                  isCurrent ? 'font-medium text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function ImportWizard() {
  const step = useImportStore((s) => s.step)
  const setStep = useImportStore((s) => s.setStep)
  const file = useImportStore((s) => s.file)
  const rawRows = useImportStore((s) => s.rawRows)
  const selectedProfileId = useImportStore((s) => s.selectedProfileId)
  const delimiter = useImportStore((s) => s.delimiter)
  const skipRows = useImportStore((s) => s.skipRows)
  const columnMapping = useImportStore((s) => s.columnMapping)
  const dateFormat = useImportStore((s) => s.dateFormat)
  const amountStyle = useImportStore((s) => s.amountStyle)
  const debitIsNegative = useImportStore((s) => s.debitIsNegative)
  const expenseIndicator = useImportStore((s) => s.expenseIndicator)
  const parsedTransactions = useImportStore((s) => s.parsedTransactions)
  const excludedIndices = useImportStore((s) => s.excludedIndices)
  const hashes = useImportStore((s) => s.hashes)
  const selectedAccountId = useImportStore((s) => s.selectedAccountId)
  const setSelectedAccountId = useImportStore((s) => s.setSelectedAccountId)
  const setParsedTransactions = useImportStore((s) => s.setParsedTransactions)
  const setDuplicateIndices = useImportStore((s) => s.setDuplicateIndices)
  const setHashes = useImportStore((s) => s.setHashes)
  const setAllExcluded = useImportStore((s) => s.setAllExcluded)
  const setImportResults = useImportStore((s) => s.setImportResults)

  const { accounts } = useAccounts()

  const [isProcessing, setIsProcessing] = useState(false)

  const canGoNext = useMemo(() => {
    switch (step) {
      case 'upload':
        return file !== null
      case 'configure':
        return true
      case 'map': {
        const hasDate = columnMapping.date !== null
        const hasAmount =
          amountStyle === 'single'
            ? columnMapping.amount !== null
            : amountStyle === 'sign'
              ? columnMapping.amount !== null &&
                columnMapping.signIndicator !== null &&
                expenseIndicator.trim() !== ''
              : columnMapping.debit !== null && columnMapping.credit !== null
        return hasDate && hasAmount
      }
      case 'preview': {
        const nonExcluded = parsedTransactions.length - excludedIndices.size
        return nonExcluded > 0
      }
      case 'import':
        return false
    }
  }, [step, file, columnMapping, amountStyle, expenseIndicator, parsedTransactions.length, excludedIndices.size])

  const stepIndex = STEPS.findIndex((s) => s.key === step)
  const canGoBack = stepIndex > 0 && step !== 'import'

  const handleNext = useCallback(async () => {
    const idx = STEPS.findIndex((s) => s.key === step)
    if (idx < 0 || idx >= STEPS.length - 1) return

    if (step === 'map') {
      setIsProcessing(true)
      try {
        const transactions = []
        const errors: number[] = []

        for (let i = 0; i < rawRows.length; i++) {
          try {
            const txn = mapRowToTransaction(
              rawRows[i],
              columnMapping,
              dateFormat,
              amountStyle,
              debitIsNegative,
              expenseIndicator
            )
            transactions.push(txn)
          } catch {
            errors.push(i)
          }
        }

        if (transactions.length === 0) {
          toast.error('No transactions could be parsed. Check your column mapping and date format.')
          setIsProcessing(false)
          return
        }

        if (errors.length > 0) {
          toast.warning(`${errors.length} row(s) could not be parsed and will be skipped.`)
        }

        const { duplicateIndices: dupes, hashes: txnHashes } =
          await detectDuplicates(transactions)

        setParsedTransactions(transactions)
        setDuplicateIndices(dupes)
        setHashes(txnHashes)
        setAllExcluded(new Set(dupes))

        setStep(STEPS[idx + 1].key)
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Failed to parse transactions'
        )
      } finally {
        setIsProcessing(false)
      }
      return
    }

    setStep(STEPS[idx + 1].key)
  }, [
    step,
    rawRows,
    columnMapping,
    dateFormat,
    amountStyle,
    debitIsNegative,
    expenseIndicator,
    setStep,
    setParsedTransactions,
    setDuplicateIndices,
    setHashes,
    setAllExcluded,
  ])

  const handleBack = useCallback(() => {
    const idx = STEPS.findIndex((s) => s.key === step)
    if (idx > 0) {
      setStep(STEPS[idx - 1].key)
    }
  }, [step, setStep])

  const handleImport = useCallback(async () => {
    setIsProcessing(true)
    try {
      const importId = uuidv4()
      const toImport = parsedTransactions
        .map((txn, i) => ({ txn, i }))
        .filter(({ i }) => !excludedIndices.has(i))

      const transactionData = toImport.map(({ txn, i }) => ({
        date: txn.date,
        description: txn.description,
        merchant: txn.merchant,
        amount: txn.amount,
        type: txn.type,
        categoryId: null as string | null,
        accountId: selectedAccountId,
        notes: txn.notes,
        offsetAccount: txn.offsetAccount ?? '',
        paymentReference: txn.paymentReference ?? '',
        tags: [] as string[],
        importId,
        importHash: hashes[i],
        isManual: false,
        splitParts: [] as Array<{ categoryId: string; amount: number; note: string }>,
      }))

      const importedCount = await bulkCreateTransactions(transactionData)

      // Auto-categorize imported transactions
      const importedIds = await db.transactions
        .where('importId')
        .equals(importId)
        .primaryKeys()
      const { categorized } = await applyRulesToTransactions(importedIds as string[])

      // Update the profile with the settings used for this import
      if (selectedProfileId) {
        await updateImportProfile(selectedProfileId, {
          columnMapping,
          dateFormat,
          delimiter,
          skipRows,
          amountStyle,
          debitIsNegative,
          expenseIndicator,
        })
      }

      const duplicateCount = excludedIndices.size
      const errorCount = rawRows.length - parsedTransactions.length

      setImportResults(importedCount, duplicateCount, errorCount)
      setStep('import')

      const msg = categorized > 0
        ? `Successfully imported ${importedCount} transactions (${categorized} auto-categorized)`
        : `Successfully imported ${importedCount} transactions`
      toast.success(msg)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to import transactions'
      )
    } finally {
      setIsProcessing(false)
    }
  }, [
    parsedTransactions,
    excludedIndices,
    hashes,
    selectedAccountId,
    rawRows.length,
    setImportResults,
    setStep,
    selectedProfileId,
    columnMapping,
    dateFormat,
    delimiter,
    skipRows,
    amountStyle,
    debitIsNegative,
    expenseIndicator,
  ])

  return (
    <div className="space-y-6">
      <StepIndicator currentStep={step} />

      <Separator />

      <div className="min-h-64">
        {step === 'upload' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Upload CSV File</h3>
              <p className="text-sm text-muted-foreground">
                Select a CSV file exported from your bank or financial institution.
              </p>
            </div>
            <CsvUploadZone />
            {file && accounts.length > 0 && (
              <div className="space-y-1.5">
                <Label>Account (optional)</Label>
                <Select
                  value={selectedAccountId ?? '__none__'}
                  onValueChange={(v) => setSelectedAccountId(v === '__none__' ? null : v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">No account</SelectItem>
                    {accounts.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.name}
                        {a.institution && (
                          <span className="text-muted-foreground"> — {a.institution}</span>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        )}

        {step === 'configure' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Configure Import</h3>
              <p className="text-sm text-muted-foreground">
                Select a saved profile or configure settings for this import.
              </p>
            </div>
            <ImportProfileSelector />
          </div>
        )}

        {step === 'map' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Map Columns</h3>
              <p className="text-sm text-muted-foreground">
                Match CSV columns to transaction fields.
              </p>
            </div>
            <ColumnMapper />
          </div>
        )}

        {step === 'preview' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Preview Transactions</h3>
              <p className="text-sm text-muted-foreground">
                Review parsed transactions before importing. Uncheck rows to exclude them.
              </p>
            </div>
            <DuplicateReview />
            <ImportPreviewTable />
          </div>
        )}

        {step === 'import' && <ImportSummary />}
      </div>

      {step !== 'import' && (
        <>
          <Separator />
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={handleBack} disabled={!canGoBack || isProcessing}>
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>

            {step === 'preview' ? (
              <Button onClick={handleImport} disabled={!canGoNext || isProcessing}>
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Import
                  </>
                )}
              </Button>
            ) : (
              <Button onClick={handleNext} disabled={!canGoNext || isProcessing}>
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
