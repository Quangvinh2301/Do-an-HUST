import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/lib/types'

interface AuthState {
  user: User | null
  basicToken: string | null
  setAuth: (user: User, basicToken: string) => void
  updateUser: (patch: Partial<User>) => void
  logout: () => void
}

const IS_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      basicToken: null,
      setAuth: (user, basicToken) => set({ user, basicToken }),
      updateUser: (patch) =>
        set((state) => (state.user ? { user: { ...state.user, ...patch } } : state)),
      logout: () => set({ user: null, basicToken: null }),
    }),
    { name: IS_MOCK ? 'ielts-hust-auth-mock' : 'ielts-hust-auth-live' },
  ),
)
