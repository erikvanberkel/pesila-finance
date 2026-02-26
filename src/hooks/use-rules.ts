import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db'

export function useRules() {
  const rules = useLiveQuery(() => db.rules.orderBy('priority').toArray())
  return { rules: rules ?? [], isLoading: rules === undefined }
}

export function useRule(id: string) {
  return useLiveQuery(() => db.rules.get(id), [id])
}
