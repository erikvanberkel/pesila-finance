import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { matchRule } from '@/services/categorization-engine'
import { db } from '@/db'
import { useUIStore } from '@/stores/ui-store'
import { formatCurrency, formatDate } from '@/lib/utils'
import { RuleMatchType } from '@/types'
import type { CategorizationRule, Transaction } from '@/types'

interface RuleTesterProps {
  rule: CategorizationRule | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const MATCH_TYPE_LABELS: Record<RuleMatchType, string> = {
  [RuleMatchType.CONTAINS]: 'Contains',
  [RuleMatchType.STARTS_WITH]: 'Starts With',
  [RuleMatchType.ENDS_WITH]: 'Ends With',
  [RuleMatchType.EXACT]: 'Exact Match',
  [RuleMatchType.REGEX]: 'Regex',
}

const DISPLAY_LIMIT = 20

export function RuleTester({ rule, open, onOpenChange }: RuleTesterProps) {
  const activeAccountId = useUIStore((s) => s.activeAccountId)
  const transactions = useLiveQuery(
    () => {
      if (!activeAccountId) return Promise.resolve([])
      return db.transactions.where('accountId').equals(activeAccountId).toArray()
    },
    [activeAccountId],
  )
  const [matches, setMatches] = useState<Transaction[]>([])
  const [totalTransactions, setTotalTransactions] = useState(0)
  const [isChecking, setIsChecking] = useState(false)

  useEffect(() => {
    if (!open || !rule || transactions === undefined) {
      setMatches([])
      setTotalTransactions(0)
      return
    }

    setIsChecking(true)

    // Run matching in a microtask to allow the loading state to render
    const timeoutId = setTimeout(() => {
      const allTransactions = transactions
      setTotalTransactions(allTransactions.length)

      const matched = allTransactions.filter((txn) => matchRule(rule, txn))
      setMatches(matched)
      setIsChecking(false)
    }, 0)

    return () => clearTimeout(timeoutId)
  }, [open, rule, transactions])

  if (!rule) return null

  const displayedMatches = matches.slice(0, DISPLAY_LIMIT)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Test Rule: {rule.name}</DialogTitle>
          <DialogDescription>
            Preview which transactions match this rule.
          </DialogDescription>
        </DialogHeader>

        {/* Rule details */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">
            Field: {rule.field === 'description' ? 'Description' : 'Merchant'}
          </Badge>
          <Badge variant="secondary">
            Match: {MATCH_TYPE_LABELS[rule.matchType]}
          </Badge>
          <Badge variant="outline" className="font-mono">
            {rule.pattern}
          </Badge>
          {rule.amountMin !== null && (
            <Badge variant="secondary">
              Min: {formatCurrency(rule.amountMin)}
            </Badge>
          )}
          {rule.amountMax !== null && (
            <Badge variant="secondary">
              Max: {formatCurrency(rule.amountMax)}
            </Badge>
          )}
        </div>

        {/* Results */}
        {isChecking ? (
          <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            <span className="text-sm">Testing rule against transactions...</span>
          </div>
        ) : (
          <>
            <div className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{matches.length}</span>
              {' '}of{' '}
              <span className="font-medium text-foreground">{totalTransactions}</span>
              {' '}transactions match this rule
            </div>

            {matches.length > 0 ? (
              <div className="max-h-64 overflow-y-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedMatches.map((txn) => (
                      <TableRow key={txn.id}>
                        <TableCell className="text-muted-foreground">
                          {formatDate(txn.date)}
                        </TableCell>
                        <TableCell>{txn.description}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(txn.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="py-6 text-center text-sm text-muted-foreground">
                No transactions match this rule.
              </div>
            )}

            {matches.length > DISPLAY_LIMIT && (
              <p className="text-xs text-muted-foreground text-center">
                Showing first {DISPLAY_LIMIT} of {matches.length} matches
              </p>
            )}
          </>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
