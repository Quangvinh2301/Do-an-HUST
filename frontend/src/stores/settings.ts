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
      dark: true,
      fontSize: 16,
      sidebarCollapsed: false,
      toggleDark: () => set((s) => ({ dark: !s.dark })),
      setFontSize: (fontSize) => set({ fontSize: Math.min(22, Math.max(13, fontSize)) }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    }),
    {
      name: 'ielts-hust-settings',
      version: 2,
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<SettingsState>
        if (version < 2) {
          return {
            fontSize: state.fontSize ?? 16,
            sidebarCollapsed: state.sidebarCollapsed ?? false,
            dark: true,
          }
        }
        return state as SettingsState
      },
    },
  ),
)
