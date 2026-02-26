import { useEffect } from 'react'
import { ImportWizard } from '@/components/import/import-wizard'
import { useImportStore } from '@/stores/import-store'

export function ImportPage() {
  const reset = useImportStore((s) => s.reset)

  useEffect(() => {
    return () => reset()
  }, [reset])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Import Transactions</h2>
        <p className="text-muted-foreground">
          Upload a CSV file from your bank to import transactions.
        </p>
      </div>
      <ImportWizard />
    </div>
  )
}
