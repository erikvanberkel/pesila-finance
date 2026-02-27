export interface Category {
  id: string
  name: string
  icon: string
  color: string
  parentId: string | null
  accountId: string
  isDefault: boolean
  sortOrder: number
  createdAt: Date
}
