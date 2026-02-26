export interface DefaultCategory {
  name: string
  icon: string
  color: string
}

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: 'Food & Dining', icon: 'utensils', color: '#ef4444' },
  { name: 'Groceries', icon: 'shopping-cart', color: '#f97316' },
  { name: 'Transportation', icon: 'car', color: '#eab308' },
  { name: 'Housing & Rent', icon: 'home', color: '#22c55e' },
  { name: 'Utilities', icon: 'zap', color: '#14b8a6' },
  { name: 'Entertainment', icon: 'tv', color: '#3b82f6' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#8b5cf6' },
  { name: 'Health & Medical', icon: 'heart-pulse', color: '#ec4899' },
  { name: 'Income', icon: 'trending-up', color: '#10b981' },
  { name: 'Transfer', icon: 'arrow-left-right', color: '#6b7280' },
  { name: 'Subscriptions', icon: 'repeat', color: '#f59e0b' },
  { name: 'Travel', icon: 'plane', color: '#06b6d4' },
  { name: 'Education', icon: 'graduation-cap', color: '#6366f1' },
  { name: 'Personal Care', icon: 'scissors', color: '#d946ef' },
  { name: 'Gifts & Donations', icon: 'gift', color: '#f43f5e' },
  { name: 'Uncategorized', icon: 'help-circle', color: '#9ca3af' },
]

export const DATE_FORMAT_OPTIONS = [
  { label: 'MM/DD/YYYY', value: 'MM/dd/yyyy' },
  { label: 'DD/MM/YYYY', value: 'dd/MM/yyyy' },
  { label: 'YYYY-MM-DD', value: 'yyyy-MM-dd' },
  { label: 'M/D/YYYY', value: 'M/d/yyyy' },
  { label: 'DD-MMM-YYYY', value: 'dd-MMM-yyyy' },
  { label: 'DD-MM-YYYY', value: 'dd-MM-yyyy' },
]
