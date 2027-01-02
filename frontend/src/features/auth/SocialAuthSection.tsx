import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, ChevronRight, KeyRound, Mail, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import type { AuthProvider, OAuthProviderStatus } from '@/lib/types'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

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

const PROVIDERS_CACHE_KEY = 'ielts_oauth_providers_v1'

function readCachedProviders(): OAuthProviderStatus[] {
  try {
    const raw = sessionStorage.getItem(PROVIDERS_CACHE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as { savedAt: number; data: OAuthProviderStatus[] }
    if (Array.isArray(parsed?.data) && Date.now() - parsed.savedAt < 600_000) {
      return parsed.data
    }
  } catch {
    // ignore storage errors
  }
  return []
}

export function SocialAuthSection({ mode = 'login' }: { mode?: 'login' | 'register' }) {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [providers, setProviders] = useState<OAuthProviderStatus[]>(readCachedProviders)
  const [notice, setNotice] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState<Exclude<AuthProvider, 'LOCAL'> | null>(null)

  const [eduModalOpen, setEduModalOpen] = useState(false)
  const [eduStep, setEduStep] = useState<'email' | 'otp'>('email')
  const [eduEmail, setEduEmail] = useState('')
  const [eduFullName, setEduFullName] = useState('')
  const [eduOtp, setEduOtp] = useState('')
  const [eduLoading, setEduLoading] = useState(false)
  const [eduError, setEduError] = useState<string | null>(null)
  const [eduHint, setEduHint] = useState<string | null>(null)

  const fetchProvidersFresh = async (): Promise<OAuthProviderStatus[] | null> => {
    try {
      const list = await api.getOAuthProviders()
      setProviders(list)
      setNotice(null)
      try {
        sessionStorage.setItem(PROVIDERS_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: list }))
      } catch {
        // ignore quota errors
      }
      return list
    } catch {
      return null
    }
  }

  useEffect(() => {
    void fetchProvidersFresh()
    const onBackendReady = () => {
      void fetchProvidersFresh()
    }
    window.addEventListener('backend:ready', onBackendReady)
    return () => window.removeEventListener('backend:ready', onBackendReady)
  }, [])

  const handleClickProvider = async (provider: Exclude<AuthProvider, 'LOCAL'>) => {
    setNotice(null)
    let list = providers
    if (list.length === 0) {
      setRedirecting(provider)
      const fresh = await fetchProvidersFresh()
      if (!fresh) {
        setRedirecting(null)
        setNotice(
          'Máy chủ đang khởi động lại hoặc kết nối tạm gián đoạn (mất khoảng 20–60 giây). Vui lòng đợi vài giây rồi bấm lại.',
        )
        return
      }
      list = fresh
    }

    const status = list.find((item) => item.provider === provider)
    if (provider === 'MICROSOFT_HUST' && status?.configured && status.authMethod === 'EDU_OTP') {
      setRedirecting(null)
      setEduStep('email')
      setEduOtp('')
      setEduError(null)
      setEduHint(null)
      setEduModalOpen(true)
      return
    }
    if (status?.configured && status.authorizeUrl) {
      setRedirecting(provider)
      window.location.href = resolveAuthorizeUrl(status.authorizeUrl)
      return
    }
    setRedirecting(null)
    setNotice(
      `Cổng xác thực ${PROVIDER_LABELS[provider]} thật chưa được cấu hình Client ID / Secret trên máy chủ. Vui lòng dùng phương thức khác hoặc hoàn tất cấu hình OAuth 2.0.`,
    )
  }

  const handleSendEduOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setEduError(null)
    setEduHint(null)
    const cleanEmail = eduEmail.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setEduError('Vui lòng nhập email trường học hợp lệ (ví dụ: ten@truong.edu.vn).')
      return
    }
    setEduLoading(true)
    try {
      const res = await api.requestEduOtp({
        email: cleanEmail,
        fullName: eduFullName.trim() || undefined,
      })
      setEduHint(res.message)
      setEduStep('otp')
      toast.success('Đã gửi mã OTP tới hộp thư .edu', `Kiểm tra Outlook của ${res.email}`)
    } catch (err) {
      setEduError(errorMessage(err))
    } finally {
      setEduLoading(false)
    }
  }

  const handleVerifyEduOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setEduError(null)
    const code = eduOtp.trim()
    if (code.length !== 6) {
      setEduError('Vui lòng nhập đủ 6 chữ số mã xác thực trong hộp thư .edu.')
      return
    }
    setEduLoading(true)
    try {
      const { user, accessToken } = await api.verifyEduOtp({
        email: eduEmail.trim().toLowerCase(),
        code,
        fullName: eduFullName.trim() || undefined,
      })
      setAuth(user, accessToken)
      setEduModalOpen(false)
      toast.success(
        'Xác thực Office 365 (.edu) thành công!',
        `Chào mừng ${user.fullName} · Đã kích hoạt ưu đãi +15 lượt chấm AI/tháng.`,
      )
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setEduError(errorMessage(err))
    } finally {
      setEduLoading(false)
    }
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

      {/* Real Office 365 (.edu) Email OTP Verification Dialog */}
      <Dialog
        open={eduModalOpen}
        onOpenChange={(open) => {
          if (!eduLoading) setEduModalOpen(open)
        }}
      >
        <DialogContent className="max-w-md">
          <DialogTitle className="flex items-center gap-2.5 text-lg font-bold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary-soft">
              <MicrosoftIcon className="size-4" />
            </span>
            <span>Xác thực Office 365 Sinh viên (.edu)</span>
          </DialogTitle>

          {eduStep === 'email' ? (
            <form onSubmit={handleSendEduOtp} className="mt-3 space-y-4">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Nhập email sinh viên / giảng viên trường học có đuôi{' '}
                <code className="font-mono font-bold text-primary">.edu</code> hoặc{' '}
                <code className="font-mono font-bold text-primary">.edu.vn</code>. Hệ thống sẽ gửi{' '}
                <strong>mã OTP 6 chữ số thật</strong> thẳng vào hộp thư Office 365 (Outlook) của bạn
                để xác thực và kích hoạt ngay ưu đãi <strong>+15 lượt chấm AI/tháng</strong>.
              </p>

              <div className="space-y-2.5">
                <div>
                  <label htmlFor="edu-email-input" className="mb-1 block text-xs font-semibold">
                    Email trường học (.edu / .edu.vn)
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="edu-email-input"
                      type="email"
                      required
                      value={eduEmail}
                      onChange={(e) => setEduEmail(e.target.value)}
                      placeholder="ten.sv@truong.edu.vn"
                      className="pl-9"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edu-name-input" className="mb-1 block text-xs font-semibold">
                    Họ và tên <span className="font-normal text-muted-foreground">(tùy chọn nếu đã có tài khoản)</span>
                  </label>
                  <Input
                    id="edu-name-input"
                    type="text"
                    value={eduFullName}
                    onChange={(e) => setEduFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                  />
                </div>
              </div>

              {eduError && (
                <div className="flex items-start gap-2 rounded-xl border border-danger/35 bg-danger-soft px-3 py-2.5 text-xs text-danger">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{eduError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  disabled={eduLoading}
                  onClick={() => setEduModalOpen(false)}
                >
                  Hủy
                </Button>
                <Button type="submit" loading={eduLoading}>
                  Gửi mã OTP tới hộp thư .edu
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyEduOtp} className="mt-3 space-y-4">
              {eduHint && (
                <div className="flex items-start gap-2 rounded-xl border border-success/30 bg-success-soft px-3 py-2.5 text-xs text-success">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  <span>{eduHint}</span>
                </div>
              )}

              <div>
                <label htmlFor="edu-otp-input" className="mb-1 block text-xs font-semibold">
                  Nhập mã xác thực 6 chữ số từ hộp thư Outlook (.edu)
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="edu-otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={eduOtp}
                    onChange={(e) => setEduOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="pl-9 text-center font-mono text-lg font-extrabold tracking-[0.35em]"
                  />
                </div>
              </div>

              {eduError && (
                <div className="flex items-start gap-2 rounded-xl border border-danger/35 bg-danger-soft px-3 py-2.5 text-xs text-danger">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{eduError}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={eduLoading}
                  onClick={() => {
                    setEduStep('email')
                    setEduError(null)
                  }}
                  className="font-semibold text-muted-foreground hover:text-foreground"
                >
                  ← Đổi email khác
                </button>
                <button
                  type="button"
                  disabled={eduLoading}
                  onClick={handleSendEduOtp}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <RefreshCw className="size-3" /> Gửi lại mã mới
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  disabled={eduLoading}
                  onClick={() => setEduModalOpen(false)}
                >
                  Đóng
                </Button>
                <Button type="submit" loading={eduLoading}>
                  Xác nhận &amp; Đăng nhập
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
