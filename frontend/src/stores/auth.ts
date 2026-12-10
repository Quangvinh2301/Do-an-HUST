import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/lib/types'

interface AuthState {
  user: User | null
  accessToken: string | null
  setAuth: (user: User, accessToken: string) => void
  updateUser: (patch: Partial<User>) => void
  logout: () => void
}

const IS_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setAuth: (user, accessToken) => set({ user, accessToken }),
      updateUser: (patch) =>
        set((state) => (state.user ? { user: { ...state.user, ...patch } } : state)),
      logout: () => set({ user: null, accessToken: null }),
    }),
    { name: IS_MOCK ? 'ielts-hust-auth-jwt-mock' : 'ielts-hust-auth-jwt-live' },
  ),
)
