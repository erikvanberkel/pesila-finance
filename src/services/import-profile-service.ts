import { v4 as uuidv4 } from 'uuid'
import { db } from '@/db'
import type { ImportProfile } from '@/types'

export async function createImportProfile(
  data: Omit<ImportProfile, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = uuidv4()
  const now = new Date()
  const profile: ImportProfile = {
    ...data,
    id,
    createdAt: now,
    updatedAt: now,
  }
  await db.importProfiles.add(profile)
  return id
}

export async function updateImportProfile(
  id: string,
  updates: Partial<Omit<ImportProfile, 'id' | 'createdAt'>>
): Promise<void> {
  await db.importProfiles.update(id, {
    ...updates,
    updatedAt: new Date(),
  })
}

export async function deleteImportProfile(id: string): Promise<void> {
  await db.importProfiles.delete(id)
}

export async function getImportProfile(id: string): Promise<ImportProfile | undefined> {
  return db.importProfiles.get(id)
}

export async function getAllImportProfiles(): Promise<ImportProfile[]> {
  return db.importProfiles.toArray()
}
