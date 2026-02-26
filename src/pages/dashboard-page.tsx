import { LayoutDashboard } from 'lucide-react'

export function DashboardPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted-foreground">
      <LayoutDashboard className="h-12 w-12" />
      <h2 className="text-xl font-semibold">Dashboard</h2>
      <p className="text-sm">Charts and statistics will appear here.</p>
    </div>
  )
}
