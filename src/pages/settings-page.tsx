import { Settings } from 'lucide-react'

export function SettingsPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted-foreground">
      <Settings className="h-12 w-12" />
      <h2 className="text-xl font-semibold">Settings</h2>
      <p className="text-sm">Export data and configure preferences here.</p>
    </div>
  )
}
