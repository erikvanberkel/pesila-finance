import { v4 as uuidv4 } from 'uuid'
import { db } from './index'
import { DEFAULT_CATEGORIES, SEED_VERSION } from '@/lib/constants'

const SEED_VERSION_KEY = 'pesila-seed-version'

function buildDefaults() {
  return DEFAULT_CATEGORIES.map((cat, index) => ({
    id: uuidv4(),
    name: cat.name,
    icon: cat.icon,
    color: cat.color,
    parentId: null,
    isDefault: true,
    sortOrder: index,
    createdAt: new Date(),
  }))
}

let seeding: Promise<void> | null = null

export function seedDatabase() {
  if (!seeding) seeding = doSeed()
  return seeding
}

async function doSeed() {
  const storedVersion = Number(localStorage.getItem(SEED_VERSION_KEY) || '0')

  if (storedVersion >= SEED_VERSION) return

  // Mark version immediately to prevent concurrent runs
  localStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION))

  // Remove old default categories (preserves user-created ones)
  const oldDefaults = await db.categories.filter((c) => c.isDefault).toArray()
  if (oldDefaults.length > 0) {
    await db.categories.bulkDelete(oldDefaults.map((c) => c.id))
  }

  // Determine sortOrder offset to place defaults after user categories
  const userCategories = await db.categories.toArray()
  const maxSort = userCategories.reduce((max, c) => Math.max(max, c.sortOrder), -1)

  const newDefaults = buildDefaults().map((c, i) => ({
    ...c,
    sortOrder: maxSort + 1 + i,
  }))

  await db.categories.bulkAdd(newDefaults)
}

const MIGRATION_VERSION_KEY = 'pesila-migration-version'
const CURRENT_MIGRATION = 1

let migrating: Promise<void> | null = null

export function runMigrations() {
  if (!migrating) migrating = doMigrations()
  return migrating
}

async function doMigrations() {
  const storedVersion = Number(localStorage.getItem(MIGRATION_VERSION_KEY) || '0')
  if (storedVersion >= CURRENT_MIGRATION) return

  // Migration 1: remove Transfer category, use transfer type instead
  if (storedVersion < 1) {
    const transferCats = await db.categories
      .where('name')
      .equals('Transfer')
      .filter((c) => c.isDefault)
      .toArray()
    for (const cat of transferCats) {
      await db.transactions
        .where('categoryId')
        .equals(cat.id)
        .modify({ categoryId: null, type: 'transfer' })
      await db.categories.delete(cat.id)
    }
  }

  localStorage.setItem(MIGRATION_VERSION_KEY, String(CURRENT_MIGRATION))
}
