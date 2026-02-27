import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface DateRange {
  from: Date | null
  to: Date | null
}

interface UIState {
  sidebarCollapsed: boolean
  theme: 'light' | 'dark'
  dateRange: DateRange
  activeAccountId: string | null
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
  setDateRange: (range: DateRange) => void
  setActiveAccountId: (id: string | null) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      theme: 'light',
      dateRange: { from: null, to: null },
      activeAccountId: null,

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSidebarCollapsed: (collapsed) =>
        set({ sidebarCollapsed: collapsed }),

      setTheme: (theme) => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
        set({ theme })
      },

      toggleTheme: () =>
        set((state) => {
          const newTheme = state.theme === 'light' ? 'dark' : 'light'
          document.documentElement.classList.toggle('dark', newTheme === 'dark')
          return { theme: newTheme }
        }),

      setDateRange: (dateRange) => set({ dateRange }),
      setActiveAccountId: (activeAccountId) => set({ activeAccountId }),
    }),
    {
      name: 'pesila-ui',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
        activeAccountId: state.activeAccountId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.theme === 'dark') {
          document.documentElement.classList.add('dark')
        }
      },
    }
  )
)
