import { ArrowLeftRight } from 'lucide-react'

export function TransactionsPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted-foreground">
      <ArrowLeftRight className="h-12 w-12" />
      <h2 className="text-xl font-semibold">Transactions</h2>
      <p className="text-sm">Your transactions will appear here.</p>
    </div>
  )
}
