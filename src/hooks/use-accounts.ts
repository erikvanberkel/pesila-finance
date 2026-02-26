import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db'

export function useAccounts() {
  const accounts = useLiveQuery(() => db.accounts.toArray())
  return { accounts: accounts ?? [], isLoading: accounts === undefined }
}

export function useAccount(id: string) {
  return useLiveQuery(() => db.accounts.get(id), [id])
}
