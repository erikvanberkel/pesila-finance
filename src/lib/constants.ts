export interface DefaultCategory {
  name: string
  icon: string
  color: string
}

export const SEED_VERSION = 4

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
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
  { name: 'Transfer', icon: 'arrow-left-right', color: '#9ca3af' },
  { name: 'Client Care', icon: 'coffee', color: '#fb923c' },
  { name: 'Uncategorized', icon: 'help-circle', color: '#d4d4d4' },
]

export const DATE_FORMAT_OPTIONS = [
  { label: 'MM/DD/YYYY', value: 'MM/dd/yyyy' },
  { label: 'DD/MM/YYYY', value: 'dd/MM/yyyy' },
  { label: 'YYYY-MM-DD', value: 'yyyy-MM-dd' },
  { label: 'M/D/YYYY', value: 'M/d/yyyy' },
  { label: 'DD-MMM-YYYY', value: 'dd-MMM-yyyy' },
  { label: 'DD-MM-YYYY', value: 'dd-MM-yyyy' },
  { label: 'YYYYMMDD', value: 'yyyyMMdd' },
]
