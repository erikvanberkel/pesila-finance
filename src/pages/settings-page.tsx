import { useRef, useState } from 'react'
import {
  Download,
  Upload,
  FileSpreadsheet,
  FileText,
  Trash2,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { exportDatabase, importDatabase } from '@/db/backup'
import { exportTransactionsCSV } from '@/services/export-service'
import { deleteImportProfile } from '@/services/import-profile-service'
import { useImportProfiles } from '@/hooks/use-import-profiles'
import { useUIStore } from '@/stores/ui-store'
import { AccountList } from '@/components/accounts/account-list'
import { db } from '@/db'

export function SettingsPage() {
  const { theme, toggleTheme } = useUIStore()
  const { profiles, isLoading: profilesLoading } = useImportProfiles()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [showImportConfirm, setShowImportConfirm] = useState(false)
  const [isExportingDB, setIsExportingDB] = useState(false)
  const [isExportingCSV, setIsExportingCSV] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [deletingProfileId, setDeletingProfileId] = useState<string | null>(
    null,
  )

  async function handleExportDB() {
    setIsExportingDB(true)
    try {
      await exportDatabase()
      toast.success('Database exported successfully')
    } catch (err) {
      toast.error(
        `Export failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      )
    } finally {
      setIsExportingDB(false)
    }
  }

  async function handleExportCSV() {
    setIsExportingCSV(true)
    try {
      const [transactions, categories] = await Promise.all([
        db.transactions.toArray(),
        db.categories.toArray(),
      ])
      if (transactions.length === 0) {
        toast.info('No transactions to export')
        return
      }
      exportTransactionsCSV(transactions, categories)
      toast.success(`Exported ${transactions.length} transactions`)
    } catch (err) {
      toast.error(
        `Export failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      )
    } finally {
      setIsExportingCSV(false)
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setImportFile(file)
      setShowImportConfirm(true)
    }
    e.target.value = ''
  }

  async function handleImportConfirm() {
    if (!importFile) return
    setIsImporting(true)
    setShowImportConfirm(false)
    try {
      await importDatabase(importFile)
      toast.success('Database restored successfully')
    } catch (err) {
      toast.error(
        `Import failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      )
    } finally {
      setIsImporting(false)
      setImportFile(null)
    }
  }

  async function handleDeleteProfile(id: string) {
    try {
      await deleteImportProfile(id)
      toast.success('Import profile deleted')
    } catch (err) {
      toast.error(
        `Delete failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      )
    } finally {
      setDeletingProfileId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">
          Manage your data and preferences.
        </p>
      </div>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>Export or restore your data.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              onClick={handleExportDB}
              disabled={isExportingDB}
              variant="outline"
            >
              {isExportingDB ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Export Database (JSON)
            </Button>
            <Button
              onClick={handleExportCSV}
              disabled={isExportingCSV}
              variant="outline"
            >
              {isExportingCSV ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileSpreadsheet className="mr-2 h-4 w-4" />
              )}
              Export Transactions (CSV)
            </Button>
          </div>

          <Separator />

          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              Restore from a previously exported JSON backup. This will replace
              all existing data.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              variant="outline"
            >
              {isImporting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              {isImporting ? 'Importing...' : 'Import Database (JSON)'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Accounts</CardTitle>
          <CardDescription>
            Manage your bank accounts. Each account has its own categories, rules, and transactions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AccountList />
        </CardContent>
      </Card>

      {/* Import Profiles */}
      <Card>
        <CardHeader>
          <CardTitle>Import Profiles</CardTitle>
          <CardDescription>
            Manage saved CSV import configurations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {profilesLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : profiles.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
              <FileText className="h-8 w-8" />
              <p className="text-sm">No import profiles saved yet.</p>
              <p className="text-xs">
                Profiles are created when you import a CSV file.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {profiles.map((profile) => (
                <div
                  key={profile.id}
                  className="flex items-center justify-between rounded-lg border px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{profile.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {profile.institution || 'No institution'}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="ml-2 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => setDeletingProfileId(profile.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize the look and feel.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="dark-mode">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">
                Toggle between light and dark theme.
              </p>
            </div>
            <Switch
              id="dark-mode"
              checked={theme === 'dark'}
              onCheckedChange={toggleTheme}
            />
          </div>
        </CardContent>
      </Card>

      {/* Import Confirmation Dialog */}
      <AlertDialog
        open={showImportConfirm}
        onOpenChange={setShowImportConfirm}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore Database?</AlertDialogTitle>
            <AlertDialogDescription>
              This will replace all existing data with the contents of{' '}
              <span className="font-medium">{importFile?.name}</span>. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleImportConfirm}>
              Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Profile Confirmation Dialog */}
      <AlertDialog
        open={deletingProfileId !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingProfileId(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Import Profile?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this import profile. Existing
              imported transactions will not be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deletingProfileId && handleDeleteProfile(deletingProfileId)
              }
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
