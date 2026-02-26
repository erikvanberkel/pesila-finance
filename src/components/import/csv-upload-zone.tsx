import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, X, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useImportStore } from '@/stores/import-store'
import { parseCSVFile } from '@/services/csv-parser'
import { cn } from '@/lib/utils'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function CsvUploadZone() {
  const file = useImportStore((s) => s.file)
  const setFileData = useImportStore((s) => s.setFileData)
  const reset = useImportStore((s) => s.reset)
  const [error, setError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setError(null)

      if (acceptedFiles.length === 0) {
        return
      }

      const csvFile = acceptedFiles[0]

      if (csvFile.size === 0) {
        setError('File is empty. Please select a valid CSV file.')
        return
      }

      setIsProcessing(true)
      try {
        const result = await parseCSVFile(csvFile)
        setFileData(csvFile, result.headers, result.rows, result.detectedDelimiter)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to parse CSV file. Please check the format.'
        )
      } finally {
        setIsProcessing(false)
      }
    },
    [setFileData]
  )

  const onDropRejected = useCallback(() => {
    setError('Invalid file type. Please select a CSV file.')
  }, [])

  const handleClear = useCallback(() => {
    setError(null)
    reset()
  }, [reset])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
    disabled: file !== null || isProcessing,
  })

  if (file) {
    return (
      <Card>
        <CardContent className="flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <File className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleClear}>
            <X className="h-4 w-4" />
            <span className="sr-only">Remove file</span>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={cn(
          'cursor-pointer rounded-lg border-2 border-dashed p-10 text-center transition-colors',
          isDragActive && 'border-primary bg-primary/5',
          !isDragActive && !error && 'border-muted-foreground/25 hover:border-primary/50',
          error && 'border-destructive/50 bg-destructive/5',
          isProcessing && 'pointer-events-none opacity-60'
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full',
              isDragActive ? 'bg-primary/10' : 'bg-muted'
            )}
          >
            <Upload
              className={cn('h-6 w-6', isDragActive ? 'text-primary' : 'text-muted-foreground')}
            />
          </div>
          <div>
            <p className="text-sm font-medium">
              {isProcessing ? 'Processing...' : 'Drag & drop a CSV file'}
            </p>
            {!isProcessing && (
              <p className="mt-1 text-xs text-muted-foreground">or click to browse</p>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}
