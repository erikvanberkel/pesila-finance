import { db } from '@/db'

export async function generateImportHash(
  date: Date,
  description: string,
  amount: number
): Promise<string> {
  const canonical = `${date.toISOString().slice(0, 10)}|${description.trim().toLowerCase()}|${amount.toFixed(2)}`
  const encoded = new TextEncoder().encode(canonical)
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function findDuplicateHashes(hashes: string[]): Promise<Set<string>> {
  if (hashes.length === 0) return new Set()

  const existing = await db.transactions
    .where('importHash')
    .anyOf(hashes)
    .toArray()

  return new Set(existing.map((t) => t.importHash))
}

export interface DuplicateCheckResult {
  duplicateIndices: Set<number>
  hashes: string[]
}

export async function detectDuplicates(
  transactions: Array<{ date: Date; description: string; amount: number }>
): Promise<DuplicateCheckResult> {
  const hashes = await Promise.all(
    transactions.map((t) => generateImportHash(t.date, t.description, t.amount))
  )

  const existingHashes = await findDuplicateHashes(hashes)

  const duplicateIndices = new Set<number>()
  for (let i = 0; i < hashes.length; i++) {
    if (existingHashes.has(hashes[i])) {
      duplicateIndices.add(i)
    }
  }

  return { duplicateIndices, hashes }
}
