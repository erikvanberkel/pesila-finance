export interface DefaultCategory {
  name: string
  icon: string
  color: string
}

export type CategoryPreset = 'business' | 'personal' | 'none'

export const BUSINESS_CATEGORIES: DefaultCategory[] = [
  { name: 'Sales Revenue', icon: 'trending-up', color: '#10b981' },
  { name: 'Service Income', icon: 'briefcase', color: '#0ea5e9' },
  { name: 'Other Income', icon: 'wallet', color: '#22c55e' },
  { name: 'Tax', icon: 'landmark', color: '#ef4444' },
  { name: 'Rent & Lease', icon: 'building', color: '#f97316' },
  { name: 'Payroll', icon: 'users', color: '#eab308' },
  { name: 'Utilities', icon: 'zap', color: '#14b8a6' },
  { name: 'Office Supplies', icon: 'clipboard', color: '#3b82f6' },
  { name: 'Insurance', icon: 'shield', color: '#8b5cf6' },
  { name: 'Professional Services', icon: 'scale', color: '#ec4899' },
  { name: 'Marketing & Advertising', icon: 'megaphone', color: '#06b6d4' },
  { name: 'Software & Subscriptions', icon: 'repeat', color: '#f59e0b' },
  { name: 'Travel & Meals', icon: 'plane', color: '#6366f1' },
  { name: 'Equipment', icon: 'wrench', color: '#d946ef' },
  { name: 'Shipping & Delivery', icon: 'truck', color: '#f43f5e' },
  { name: 'Bank Fees & Interest', icon: 'credit-card', color: '#6b7280' },
  { name: 'Vehicle Expenses', icon: 'car', color: '#84cc16' },
  { name: "Owner's Draw", icon: 'user', color: '#a855f7' },
  { name: 'Client Care', icon: 'coffee', color: '#fb923c' },
  { name: 'Uncategorized', icon: 'help-circle', color: '#d4d4d4' },
]

export const PERSONAL_CATEGORIES: DefaultCategory[] = [
  { name: 'Salary & Wages', icon: 'banknote', color: '#10b981' },
  { name: 'Freelance Income', icon: 'briefcase', color: '#0ea5e9' },
  { name: 'Other Income', icon: 'wallet', color: '#22c55e' },
  { name: 'Groceries', icon: 'shopping-cart', color: '#84cc16' },
  { name: 'Rent & Mortgage', icon: 'home', color: '#f97316' },
  { name: 'Utilities', icon: 'zap', color: '#14b8a6' },
  { name: 'Transport', icon: 'car', color: '#eab308' },
  { name: 'Dining Out', icon: 'utensils', color: '#fb923c' },
  { name: 'Entertainment', icon: 'tv', color: '#6366f1' },
  { name: 'Health & Medical', icon: 'heart-pulse', color: '#ef4444' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#ec4899' },
  { name: 'Home & Appliances', icon: 'tv', color: '#78716c' },
  { name: 'Insurance', icon: 'shield', color: '#8b5cf6' },
  { name: 'Subscriptions', icon: 'repeat', color: '#f59e0b' },
  { name: 'Education', icon: 'graduation-cap', color: '#3b82f6' },
  { name: 'Travel', icon: 'plane', color: '#06b6d4' },
  { name: 'Gifts & Donations', icon: 'gift', color: '#d946ef' },
  { name: 'Personal Care', icon: 'sparkles', color: '#f43f5e' },
  { name: 'Savings & Investments', icon: 'piggy-bank', color: '#a855f7' },
  { name: 'Tax', icon: 'landmark', color: '#ef4444' },
  { name: 'Bank Fees', icon: 'credit-card', color: '#6b7280' },
  { name: 'Uncategorized', icon: 'help-circle', color: '#d4d4d4' },
]

export const CATEGORY_PRESETS: Record<Exclude<CategoryPreset, 'none'>, DefaultCategory[]> = {
  business: BUSINESS_CATEGORIES,
  personal: PERSONAL_CATEGORIES,
}

export const DATE_FORMAT_OPTIONS = [
  { label: 'MM/DD/YYYY', value: 'MM/dd/yyyy' },
  { label: 'DD/MM/YYYY', value: 'dd/MM/yyyy' },
  { label: 'YYYY-MM-DD', value: 'yyyy-MM-dd' },
  { label: 'M/D/YYYY', value: 'M/d/yyyy' },
  { label: 'DD-MMM-YYYY', value: 'dd-MMM-yyyy' },
  { label: 'DD-MM-YYYY', value: 'dd-MM-yyyy' },
  { label: 'YYYYMMDD', value: 'yyyyMMdd' },
]
