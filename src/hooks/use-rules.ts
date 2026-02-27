import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db'
import { useUIStore } from '@/stores/ui-store'

export function useRules() {
  const activeAccountId = useUIStore((s) => s.activeAccountId)
  const rules = useLiveQuery(
    () => {
      if (!activeAccountId) return Promise.resolve([])
      return db.rules.where('accountId').equals(activeAccountId).sortBy('priority')
    },
    [activeAccountId]
  )
  return { rules: rules ?? [], isLoading: rules === undefined }
}

export function useRule(id: string) {
  return useLiveQuery(() => db.rules.get(id), [id])
}
