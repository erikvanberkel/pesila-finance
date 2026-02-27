export interface Account {
  id: string
  name: string
  institution: string
  accountNumbers: string[]
  importProfileId: string | null
  createdAt: Date
}
