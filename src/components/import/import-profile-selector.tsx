import { useState, useCallback } from 'react'
import { Save } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useImportStore } from '@/stores/import-store'
import { useImportProfiles } from '@/hooks/use-import-profiles'
import { createImportProfile, updateImportProfile } from '@/services/import-profile-service'
import { toast } from 'sonner'

export function ImportProfileSelector() {
  const { profiles } = useImportProfiles()
  const selectedProfileId = useImportStore((s) => s.selectedProfileId)
  const setSelectedProfileId = useImportStore((s) => s.setSelectedProfileId)
  const setColumnMapping = useImportStore((s) => s.setColumnMapping)
  const setDateFormat = useImportStore((s) => s.setDateFormat)
  const setDelimiter = useImportStore((s) => s.setDelimiter)
  const setSkipRows = useImportStore((s) => s.setSkipRows)
  const setAmountStyle = useImportStore((s) => s.setAmountStyle)
  const setDebitIsNegative = useImportStore((s) => s.setDebitIsNegative)
  const setExpenseIndicator = useImportStore((s) => s.setExpenseIndicator)
  const columnMapping = useImportStore((s) => s.columnMapping)
  const dateFormat = useImportStore((s) => s.dateFormat)
  const delimiter = useImportStore((s) => s.delimiter)
  const skipRows = useImportStore((s) => s.skipRows)
  const amountStyle = useImportStore((s) => s.amountStyle)
  const debitIsNegative = useImportStore((s) => s.debitIsNegative)
  const expenseIndicator = useImportStore((s) => s.expenseIndicator)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [profileName, setProfileName] = useState('')
  const [profileInstitution, setProfileInstitution] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleProfileChange = useCallback(
    (value: string) => {
      if (value === '__new__') {
        setSelectedProfileId(null)
        return
      }

      const profile = profiles.find((p) => p.id === value)
      if (!profile) return

      setSelectedProfileId(profile.id)
      setColumnMapping(profile.columnMapping)
      setDateFormat(profile.dateFormat)
      setDelimiter(profile.delimiter)
      setSkipRows(profile.skipRows)
      setAmountStyle(profile.amountStyle)
      setDebitIsNegative(profile.debitIsNegative)
      setExpenseIndicator(profile.expenseIndicator ?? '')
    },
    [
      profiles,
      setSelectedProfileId,
      setColumnMapping,
      setDateFormat,
      setDelimiter,
      setSkipRows,
      setAmountStyle,
      setDebitIsNegative,
      setExpenseIndicator,
    ]
  )

  const handleSaveProfile = useCallback(async () => {
    const name = profileName.trim()
    if (!name) {
      toast.error('Profile name is required')
      return
    }

    setIsSaving(true)
    try {
      const data = {
        name,
        institution: profileInstitution.trim(),
        columnMapping,
        dateFormat,
        delimiter,
        skipRows,
        amountStyle,
        debitIsNegative,
        expenseIndicator,
      }

      if (selectedProfileId) {
        await updateImportProfile(selectedProfileId, data)
        toast.success('Profile updated')
      } else {
        const id = await createImportProfile(data)
        setSelectedProfileId(id)
        toast.success('Profile saved')
      }

      setDialogOpen(false)
      setProfileName('')
      setProfileInstitution('')
    } catch {
      toast.error('Failed to save profile')
    } finally {
      setIsSaving(false)
    }
  }, [
    profileName,
    profileInstitution,
    columnMapping,
    dateFormat,
    delimiter,
    skipRows,
    amountStyle,
    debitIsNegative,
    expenseIndicator,
    selectedProfileId,
    setSelectedProfileId,
  ])

  const handleOpenDialog = useCallback(() => {
    if (selectedProfileId) {
      const profile = profiles.find((p) => p.id === selectedProfileId)
      if (profile) {
        setProfileName(profile.name)
        setProfileInstitution(profile.institution)
      }
    } else {
      setProfileName('')
      setProfileInstitution('')
    }
    setDialogOpen(true)
  }, [selectedProfileId, profiles])

  return (
    <div className="flex items-end gap-2">
      <div className="flex-1 space-y-1.5">
        <Label>Import Profile</Label>
        <Select value={selectedProfileId ?? '__new__'} onValueChange={handleProfileChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a profile" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__new__">New Profile</SelectItem>
            {profiles.length > 0 && <SelectSeparator />}
            {profiles.map((profile) => (
              <SelectItem key={profile.id} value={profile.id}>
                {profile.name}
                {profile.institution && (
                  <span className="text-muted-foreground"> — {profile.institution}</span>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" onClick={handleOpenDialog}>
            <Save className="h-4 w-4" />
            Save as Profile
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedProfileId ? 'Update Import Profile' : 'Save Import Profile'}
            </DialogTitle>
            <DialogDescription>
              Save the current column mapping and settings for reuse with future imports.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Name</Label>
              <Input
                id="profile-name"
                placeholder="e.g. Chase Checking"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-institution">Institution (optional)</Label>
              <Input
                id="profile-institution"
                placeholder="e.g. Chase Bank"
                value={profileInstitution}
                onChange={(e) => setProfileInstitution(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveProfile} disabled={isSaving}>
              {isSaving ? 'Saving...' : selectedProfileId ? 'Update' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
