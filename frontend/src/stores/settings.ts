import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SettingsState {
  dark: boolean
  fontSize: number
  sidebarCollapsed: boolean
  toggleDark: () => void
  setFontSize: (size: number) => void
  toggleSidebar: () => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      dark: false,
      fontSize: 16,
      sidebarCollapsed: false,
      toggleDark: () => set((s) => ({ dark: !s.dark })),
      setFontSize: (fontSize) => set({ fontSize: Math.min(22, Math.max(13, fontSize)) }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    }),
    { name: 'ielts-hust-settings' },
  ),
)
