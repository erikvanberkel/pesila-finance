import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { useAccounts } from '@/hooks/use-accounts'
import { useUIStore } from '@/stores/ui-store'
import { AccountForm } from '@/components/accounts/account-form'

export function AppLayout() {
  const { accounts, isLoading } = useAccounts()
  const { activeAccountId, setActiveAccountId } = useUIStore()

  const needsOnboarding = !isLoading && accounts.length === 0
  const showOnboarding = needsOnboarding

  // Auto-set active account if none is set or current one was deleted
  useEffect(() => {
    if (isLoading || accounts.length === 0) return
    if (!activeAccountId || !accounts.find((a) => a.id === activeAccountId)) {
      setActiveAccountId(accounts[0].id)
    }
  }, [accounts, activeAccountId, isLoading, setActiveAccountId])

  const handleAccountCreated = (accountId: string) => {
    setActiveAccountId(accountId)
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {isLoading ? null : needsOnboarding ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <h2 className="text-2xl font-bold">Welcome to Pesila Finance</h2>
                <p className="mt-2 text-muted-foreground">
                  Create your first bank account to get started.
                </p>
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>

      <AccountForm
        open={showOnboarding}
        onOpenChange={(open) => {
          // Can't close if no accounts exist
          if (!open && accounts.length === 0) return
        }}
        onCreated={handleAccountCreated}
      />
    </div>
  )
}
