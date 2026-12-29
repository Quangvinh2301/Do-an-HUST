import { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/menu'
import { Toaster } from '@/components/ui/toaster'
import { api, USE_MOCK, warmupBackend } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { useSettingsStore } from '@/stores/settings'
import { router } from './router'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      staleTime: 3 * 60_000,
      gcTime: 15 * 60_000,
    },
  },
})

function ThemeSync() {
  const dark = useSettingsStore((s) => s.dark)
  const fontSize = useSettingsStore((s) => s.fontSize)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    document.documentElement.style.setProperty('--reading-font-size', `${fontSize}px`)
  }, [fontSize])

  return null
}

function AuthSync() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const updateUser = useAuthStore((s) => s.updateUser)

  useEffect(() => {
    const onLogout = () => {
      queryClient.clear()
    }
    window.addEventListener('auth:logout', onLogout)
    return () => window.removeEventListener('auth:logout', onLogout)
  }, [])

  useEffect(() => {
    if (USE_MOCK || !accessToken) return
    let cancelled = false
    api
      .getMe()
      .then((profile) => {
        if (!cancelled) {
          updateUser({
            id: profile.id,
            email: profile.email,
            fullName: profile.fullName,
            role: profile.role,
            avatarUrl: profile.avatarUrl,
            phone: profile.phone,
            targetBand: profile.targetBand,
            currentLevel: profile.currentLevel,
            qualification: profile.qualification,
            bio: profile.bio,
            planTier: profile.planTier,
            planExpiresAt: profile.planExpiresAt,
            aiQuotaUsed: profile.aiQuotaUsed,
            aiQuotaLimit: profile.aiQuotaLimit,
            authProvider: profile.authProvider,
            studentOrg: profile.studentOrg,
          })
        }
      })
      .catch(() => {
        // 401 is handled by axios interceptor which logs out and clears cache
      })
    return () => {
      cancelled = true
    }
  }, [accessToken, updateUser])

  return null
}

export function App() {
  useEffect(() => {
    warmupBackend()
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={300}>
        <ThemeSync />
        <AuthSync />
        <RouterProvider router={router} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  )
}
