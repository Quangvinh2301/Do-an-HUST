import { useEffect, useState } from 'react'
import { AlertCircle, ChevronRight } from 'lucide-react'
import { api } from '@/lib/api'
import type { AuthProvider, OAuthProviderStatus } from '@/lib/types'

function MicrosoftIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 21 21" className={className} aria-hidden>
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  )
}

function GoogleIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.37-2.29V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  )
}

function FacebookIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#1877F2"
        d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z"
      />
    </svg>
  )
}

const PROVIDER_LABELS: Record<Exclude<AuthProvider, 'LOCAL'>, string> = {
  MICROSOFT_HUST: 'Microsoft Office 365 (.edu)',
  GOOGLE: 'Google (Gmail)',
  FACEBOOK: 'Facebook',
}

function resolveAuthorizeUrl(rawUrl: string): string {
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl
  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api/v1'
  try {
    if (/^https?:\/\//i.test(apiBase)) {
      const origin = new URL(apiBase).origin
      return `${origin}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`
    }
  } catch {
    // fallback to relative URL
  }
  return rawUrl
}

export function SocialAuthSection({ mode = 'login' }: { mode?: 'login' | 'register' }) {
  const [providers, setProviders] = useState<OAuthProviderStatus[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState<Exclude<AuthProvider, 'LOCAL'> | null>(null)

  useEffect(() => {
    api
      .getOAuthProviders()
      .then(setProviders)
      .catch(() => {
        // Backend waking up or temporarily unreachable
      })
  }, [])

  const findProvider = (p: Exclude<AuthProvider, 'LOCAL'>) =>
    providers.find((item) => item.provider === p)

  const handleClickProvider = (provider: Exclude<AuthProvider, 'LOCAL'>) => {
    setNotice(null)
    const status = findProvider(provider)
    if (status?.configured && status.authorizeUrl) {
      setRedirecting(provider)
      window.location.href = resolveAuthorizeUrl(status.authorizeUrl)
      return
    }
    setNotice(
      `Cổng xác thực ${PROVIDER_LABELS[provider]} thật chưa được cấu hình Client ID / Secret trên máy chủ. Vui lòng dùng phương thức khác hoặc hoàn tất cấu hình OAuth 2.0.`,
    )
  }

  return (
    <div className="space-y-3">
      {/* Universal University Office 365 (.edu) real OAuth 2.0 button */}
      <button
        type="button"
        disabled={Boolean(redirecting)}
        onClick={() => handleClickProvider('MICROSOFT_HUST')}
        className="btn-shimmer group relative flex w-full items-center justify-between gap-3 rounded-2xl border border-blue-500/35 bg-gradient-to-r from-blue-50 via-indigo-50/75 to-teal-50/90 px-3.5 py-3 text-left shadow-[0_8px_24px_-12px_rgba(37,99,235,0.48)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500 hover:shadow-[0_14px_30px_-10px_rgba(37,99,235,0.58)] active:scale-[0.985] disabled:opacity-60 dark:from-blue-950/65 dark:via-indigo-950/55 dark:to-teal-950/50"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-md ring-1 ring-blue-200/80 transition-transform duration-200 group-hover:rotate-3 group-hover:scale-105 dark:bg-slate-900 dark:ring-blue-500/30">
            <MicrosoftIcon className="size-4" />
          </span>
          <div>
            <span className="block text-xs font-extrabold text-foreground">
              {redirecting === 'MICROSOFT_HUST'
                ? 'Đang chuyển tới Microsoft Office 365...'
                : `${mode === 'register' ? 'Đăng ký' : 'Đăng nhập'} bằng Office 365 Sinh viên`}
            </span>
            <span className="block text-[11px] text-muted-foreground">
              Hỗ trợ mọi tài khoản trường học đuôi <code className="font-mono font-semibold text-primary">.edu</code> / <strong>.edu.vn</strong>
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="rounded-full bg-gradient-to-r from-blue-600 to-teal-500 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
            +15 AI
          </span>
          <ChevronRight className="size-4 text-primary transition-transform duration-200 group-hover:translate-x-0.5" />
        </div>
      </button>

      {/* Real Google (Gmail) + Facebook OAuth 2.0 */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={Boolean(redirecting)}
          onClick={() => handleClickProvider('GOOGLE')}
          className="group flex h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-surface/95 px-3 text-xs font-bold text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:bg-blue-50/50 hover:shadow-[0_10px_22px_-12px_rgba(66,133,244,0.55)] active:scale-[0.98] disabled:opacity-60 dark:hover:bg-blue-950/35"
        >
          <GoogleIcon className="size-4 transition-transform duration-200 group-hover:scale-110" />
          <span>{redirecting === 'GOOGLE' ? 'Đang chuyển...' : 'Google (Gmail)'}</span>
        </button>
        <button
          type="button"
          disabled={Boolean(redirecting)}
          onClick={() => handleClickProvider('FACEBOOK')}
          className="group flex h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-surface/95 px-3 text-xs font-bold text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1877F2]/60 hover:bg-[#1877F2]/10 hover:shadow-[0_10px_22px_-12px_rgba(24,119,242,0.55)] active:scale-[0.98] disabled:opacity-60"
        >
          <FacebookIcon className="size-4 transition-transform duration-200 group-hover:scale-110" />
          <span>{redirecting === 'FACEBOOK' ? 'Đang chuyển...' : 'Facebook'}</span>
        </button>
      </div>

      {notice && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-50/90 px-3 py-2.5 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Divider */}
      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/80" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-surface px-3 text-[11px] font-medium text-muted-foreground">
            hoặc {mode === 'register' ? 'đăng ký' : 'đăng nhập'} bằng email &amp; mật khẩu
          </span>
        </div>
      </div>
    </div>
  )
}
