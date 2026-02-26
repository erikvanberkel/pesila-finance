import { Upload } from 'lucide-react'

export function ImportPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted-foreground">
      <Upload className="h-12 w-12" />
      <h2 className="text-xl font-semibold">Import</h2>
      <p className="text-sm">Import CSV files from your bank here.</p>
    </div>
  )
}
