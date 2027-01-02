import { useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import { ServerWakeBanner } from '@/components/ServerWakeBanner'
import { TooltipProvider } from '@/components/ui/menu'
import { Toaster } from '@/components/ui/toaster'
import { api, isTransientBackendError, USE_MOCK, warmupBackend } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { useSettingsStore } from '@/stores/settings'
import { router } from './router'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (isTransientBackendError(error)) return failureCount < 2
        return false
      },
      retryDelay: (attempt) => Math.min(12_000, 2_500 * (attempt + 1)),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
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
    const syncProfile = () => {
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
          // 401 is handled by axios interceptor; transient errors recover on backend:ready
        })
    }
    syncProfile()
    const onBackendReady = () => {
      if (!cancelled) syncProfile()
    }
    window.addEventListener('backend:ready', onBackendReady)
    return () => {
      cancelled = true
      window.removeEventListener('backend:ready', onBackendReady)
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
        <ServerWakeBanner />
        <RouterProvider router={router} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  )
}
