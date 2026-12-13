import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/lib/types'
import { useSessionStore } from './session'

interface AuthState {
  user: User | null
  accessToken: string | null
  setAuth: (user: User, accessToken: string) => void
  updateUser: (patch: Partial<User>) => void
  logout: () => void
}

const IS_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function clearClientUserCaches() {
  try {
    useSessionStore.getState().clearAll()
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const key = localStorage.key(i)
      if (key && key.startsWith('ielts_lesson_notes_')) {
        localStorage.removeItem(key)
      }
    }
    for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
      const key = sessionStorage.key(i)
      if (
        key &&
        (key.startsWith('ielts_flashcard_quiz_draft_') || key.startsWith('ai_report_'))
      ) {
        sessionStorage.removeItem(key)
      }
    }
    window.dispatchEvent(new CustomEvent('auth:logout'))
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setAuth: (user, accessToken) => set({ user, accessToken }),
      updateUser: (patch) =>
        set((state) => (state.user ? { user: { ...state.user, ...patch } } : state)),
      logout: () => {
        set({ user: null, accessToken: null })
        clearClientUserCaches()
      },
    }),
    { name: IS_MOCK ? 'ielts-hust-auth-jwt-mock' : 'ielts-hust-auth-jwt-live' },
  ),
)
