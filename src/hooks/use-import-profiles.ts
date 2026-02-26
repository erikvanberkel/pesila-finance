import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db'

export function useImportProfiles() {
  const profiles = useLiveQuery(() => db.importProfiles.toArray())
  return { profiles: profiles ?? [], isLoading: profiles === undefined }
}

export function useImportProfile(id: string) {
  return useLiveQuery(() => db.importProfiles.get(id), [id])
}
