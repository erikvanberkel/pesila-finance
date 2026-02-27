import { useMemo } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useImportStore } from '@/stores/import-store'
import { DateFormatSelector } from './date-format-selector'
import { cn } from '@/lib/utils'
import type { ColumnMapping } from '@/types'

const UNMAPPED = '__unmapped__'

type MappableField = {
  key: keyof ColumnMapping
  label: string
  required?: boolean
}

const COMMON_FIELDS: MappableField[] = [
  { key: 'date', label: 'Date', required: true },
  { key: 'description', label: 'Description' },
  { key: 'merchant', label: 'Merchant' },
  { key: 'notes', label: 'Notes' },
  { key: 'offsetAccount', label: 'Offset Account' },
  { key: 'paymentReference', label: 'Payment Reference' },
]

function ColumnSelect({
  field,
  headers,
  value,
  onChange,
}: {
  field: MappableField
  headers: string[]
  value: number | null
  onChange: (key: keyof ColumnMapping, idx: number | null) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label>
        {field.label}
        {field.required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      <Select
        value={value !== null ? String(value) : UNMAPPED}
        onValueChange={(v) => onChange(field.key, v === UNMAPPED ? null : Number(v))}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select column" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={UNMAPPED}>— Not mapped —</SelectItem>
          {headers.map((header, i) => (
            <SelectItem key={i} value={String(i)}>
              {header || `Column ${i + 1}`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function ColumnMapper() {
  const rawHeaders = useImportStore((s) => s.rawHeaders)
  const rawRows = useImportStore((s) => s.rawRows)
  const columnMapping = useImportStore((s) => s.columnMapping)
  const setColumnMapping = useImportStore((s) => s.setColumnMapping)
  const amountStyle = useImportStore((s) => s.amountStyle)
  const setAmountStyle = useImportStore((s) => s.setAmountStyle)
  const debitIsNegative = useImportStore((s) => s.debitIsNegative)
  const setDebitIsNegative = useImportStore((s) => s.setDebitIsNegative)
  const expenseIndicator = useImportStore((s) => s.expenseIndicator)
  const setExpenseIndicator = useImportStore((s) => s.setExpenseIndicator)

  const handleMappingChange = (key: keyof ColumnMapping, idx: number | null) => {
    setColumnMapping({ [key]: idx })
  }

  const sampleDates = useMemo(() => {
    if (columnMapping.date === null) return []
    return rawRows.slice(0, 3).map((row) => row[columnMapping.date!] ?? '')
  }, [rawRows, columnMapping.date])

  const previewRows = useMemo(() => {
    return rawRows.slice(0, 3).map((row) => ({
      date: columnMapping.date !== null ? row[columnMapping.date] ?? '' : '',
      description: columnMapping.description !== null ? row[columnMapping.description] ?? '' : '',
      amount:
        amountStyle === 'single' || amountStyle === 'sign'
          ? columnMapping.amount !== null
            ? row[columnMapping.amount] ?? ''
            : ''
          : '',
      sign:
        amountStyle === 'sign'
          ? columnMapping.signIndicator !== null
            ? row[columnMapping.signIndicator] ?? ''
            : ''
          : '',
      debit:
        amountStyle === 'dual'
          ? columnMapping.debit !== null
            ? row[columnMapping.debit] ?? ''
            : ''
          : '',
      credit:
        amountStyle === 'dual'
          ? columnMapping.credit !== null
            ? row[columnMapping.credit] ?? ''
            : ''
          : '',
      merchant: columnMapping.merchant !== null ? row[columnMapping.merchant] ?? '' : '',
      notes: columnMapping.notes !== null ? row[columnMapping.notes] ?? '' : '',
      offsetAccount: columnMapping.offsetAccount !== null ? row[columnMapping.offsetAccount] ?? '' : '',
      paymentReference: columnMapping.paymentReference !== null ? row[columnMapping.paymentReference] ?? '' : '',
    }))
  }, [rawRows, columnMapping, amountStyle])

  const hasPreviewData = previewRows.some(
    (r) => r.date || r.description || r.amount || r.debit || r.credit || r.sign
  )

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {COMMON_FIELDS.map((field) => (
          <ColumnSelect
            key={field.key}
            field={field}
            headers={rawHeaders}
            value={columnMapping[field.key]}
            onChange={handleMappingChange}
          />
        ))}
      </div>

      <Separator />

      <div className="space-y-4">
        <Label>Amount Columns</Label>
        <RadioGroup
          value={amountStyle}
          onValueChange={(v) => setAmountStyle(v as 'single' | 'dual' | 'sign')}
          className="flex flex-wrap gap-6"
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="single" id="amount-single" />
            <Label htmlFor="amount-single" className="font-normal">
              Single amount column
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="dual" id="amount-dual" />
            <Label htmlFor="amount-dual" className="font-normal">
              Separate debit/credit
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="sign" id="amount-sign" />
            <Label htmlFor="amount-sign" className="font-normal">
              Amount + sign indicator
            </Label>
          </div>
        </RadioGroup>

        {amountStyle === 'single' && (
          <ColumnSelect
            field={{ key: 'amount', label: 'Amount', required: true }}
            headers={rawHeaders}
            value={columnMapping.amount}
            onChange={handleMappingChange}
          />
        )}

        {amountStyle === 'sign' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <ColumnSelect
                field={{ key: 'amount', label: 'Amount', required: true }}
                headers={rawHeaders}
                value={columnMapping.amount}
                onChange={handleMappingChange}
              />
              <ColumnSelect
                field={{ key: 'signIndicator', label: 'Sign Indicator', required: true }}
                headers={rawHeaders}
                value={columnMapping.signIndicator}
                onChange={handleMappingChange}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="expense-indicator">
                Expense indicator value <span className="ml-1 text-destructive">*</span>
              </Label>
              <Input
                id="expense-indicator"
                placeholder='e.g. "Af", "Debit", "D"'
                value={expenseIndicator}
                onChange={(e) => setExpenseIndicator(e.target.value)}
                className="max-w-xs"
              />
              <p className="text-xs text-muted-foreground">
                The text value in the sign column that means expense. Any other value is treated as
                income.
              </p>
            </div>
          </div>
        )}

        {amountStyle === 'dual' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <ColumnSelect
                field={{ key: 'debit', label: 'Debit', required: true }}
                headers={rawHeaders}
                value={columnMapping.debit}
                onChange={handleMappingChange}
              />
              <ColumnSelect
                field={{ key: 'credit', label: 'Credit', required: true }}
                headers={rawHeaders}
                value={columnMapping.credit}
                onChange={handleMappingChange}
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="debit-negative"
                checked={debitIsNegative}
                onCheckedChange={(checked) => setDebitIsNegative(checked === true)}
              />
              <Label htmlFor="debit-negative" className="font-normal">
                Debit values are negative
              </Label>
            </div>
          </div>
        )}
      </div>

      <Separator />

      <DateFormatSelector sampleDates={sampleDates} />

      {hasPreviewData && (
        <>
          <Separator />
          <div className="space-y-2">
            <Label>Mapping Preview</Label>
            <div className="max-h-48 overflow-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    {amountStyle === 'single' ? (
                      <TableHead className="text-right">Amount</TableHead>
                    ) : amountStyle === 'sign' ? (
                      <>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Sign</TableHead>
                      </>
                    ) : (
                      <>
                        <TableHead className="text-right">Debit</TableHead>
                        <TableHead className="text-right">Credit</TableHead>
                      </>
                    )}
                    <TableHead>Merchant</TableHead>
                    <TableHead>Offset Account</TableHead>
                    <TableHead>Payment Ref</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewRows.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell className={cn(!row.date && 'text-muted-foreground')}>
                        {row.date || '—'}
                      </TableCell>
                      <TableCell className={cn(!row.description && 'text-muted-foreground')}>
                        {row.description || '—'}
                      </TableCell>
                      {amountStyle === 'single' ? (
                        <TableCell
                          className={cn('text-right', !row.amount && 'text-muted-foreground')}
                        >
                          {row.amount || '—'}
                        </TableCell>
                      ) : amountStyle === 'sign' ? (
                        <>
                          <TableCell
                            className={cn('text-right', !row.amount && 'text-muted-foreground')}
                          >
                            {row.amount || '—'}
                          </TableCell>
                          <TableCell className={cn(!row.sign && 'text-muted-foreground')}>
                            {row.sign || '—'}
                          </TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell
                            className={cn('text-right', !row.debit && 'text-muted-foreground')}
                          >
                            {row.debit || '—'}
                          </TableCell>
                          <TableCell
                            className={cn('text-right', !row.credit && 'text-muted-foreground')}
                          >
                            {row.credit || '—'}
                          </TableCell>
                        </>
                      )}
                      <TableCell className={cn(!row.merchant && 'text-muted-foreground')}>
                        {row.merchant || '—'}
                      </TableCell>
                      <TableCell className={cn(!row.offsetAccount && 'text-muted-foreground')}>
                        {row.offsetAccount || '—'}
                      </TableCell>
                      <TableCell className={cn(!row.paymentReference && 'text-muted-foreground')}>
                        {row.paymentReference || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
