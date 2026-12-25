import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, GraduationCap, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import type { AuthProvider, OAuthProviderStatus } from '@/lib/types'
import { homePathForRole } from '@/lib/utils'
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

const PROVIDER_META: Record<
  Exclude<AuthProvider, 'LOCAL'>,
  {
    title: string
    subtitle: string
    emailLabel: string
    emailPlaceholder: string
    quickSamples: { name: string; email: string; tag?: string }[]
    hint: string
  }
> = {
  MICROSOFT_HUST: {
    title: 'Đăng nhập Office 365 · ĐHBK Hà Nội (.edu)',
    subtitle:
      'Sử dụng tài khoản Microsoft Office 365 của trường (đuôi @sis.hust.edu.vn, @hust.edu.vn hoặc .edu / .edu.vn).',
    emailLabel: 'Email Office 365 trường (.edu / .edu.vn)',
    emailPlaceholder: 'ten.mssv@sis.hust.edu.vn',
    quickSamples: [
      {
        name: 'Nguyễn Quang Vinh',
        email: 'vinh.nq220805@sis.hust.edu.vn',
        tag: 'SV HUST · 20220805P',
      },
      {
        name: 'Trần Quốc Việt',
        email: 'viet.tq220441@sis.hust.edu.vn',
        tag: 'SV HUST · 20220441P',
      },
    ],
    hint: 'Hệ thống kiểm tra tự động tên miền .edu / .edu.vn và tặng đặc quyền 15 lượt chấm Writing/Speaking AI miễn phí mỗi tháng cho sinh viên Bách khoa.',
  },
  GOOGLE: {
    title: 'Tiếp tục với Google (Gmail)',
    subtitle: 'Đăng nhập nhanh bằng tài khoản Gmail hoặc Google Workspace của bạn.',
    emailLabel: 'Địa chỉ Gmail',
    emailPlaceholder: 'tenban@gmail.com',
    quickSamples: [
      { name: 'Nguyễn Quang Vinh', email: 'nguyenquangvinh230104@gmail.com', tag: 'Gmail' },
      { name: 'Minh Anh IELTS', email: 'minhanh.ielts@gmail.com', tag: 'Gmail' },
    ],
    hint: 'Tài khoản Gmail mới sẽ tự động được khởi tạo hồ sơ học viên và tặng 10 lượt chấm AI miễn phí.',
  },
  FACEBOOK: {
    title: 'Tiếp tục với Facebook',
    subtitle: 'Kết nối tài khoản Facebook để đồng bộ lộ trình học IELTS mọi lúc mọi nơi.',
    emailLabel: 'Email liên kết Facebook',
    emailPlaceholder: 'tenban@facebook.com hoặc gmail',
    quickSamples: [
      { name: 'Trần Minh Quân', email: 'minhquan.fb@gmail.com', tag: 'Facebook' },
    ],
    hint: 'Hệ thống chỉ đọc Họ tên & Email công khai để tạo tài khoản, tuyệt đối không đăng bài thay bạn.',
  },
}

export function SocialAuthSection({ mode = 'login' }: { mode?: 'login' | 'register' }) {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [providers, setProviders] = useState<OAuthProviderStatus[]>([])
  const [activeProvider, setActiveProvider] = useState<Exclude<AuthProvider, 'LOCAL'> | null>(null)
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [errMsg, setErrMsg] = useState<string | null>(null)

  useEffect(() => {
    api
      .getOAuthProviders()
      .then(setProviders)
      .catch(() => {
        // Fallback if backend temporarily unreachable
      })
  }, [])

  const findProvider = (p: Exclude<AuthProvider, 'LOCAL'>) =>
    providers.find((item) => item.provider === p)

  const handleClickProvider = (provider: Exclude<AuthProvider, 'LOCAL'>) => {
    const status = findProvider(provider)
    // Khi đã cấu hình Client ID / Secret thật ở production -> chuyển thẳng sang cổng OAuth2 chính thức!
    if (status?.configured) {
      window.location.href = status.authorizeUrl
      return
    }
    setErrMsg(null)
    setEmail('')
    setFullName('')
    setActiveProvider(provider)
  }

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeProvider) return
    const cleanEmail = email.trim().toLowerCase()
    if (
      activeProvider === 'MICROSOFT_HUST' &&
      !cleanEmail.endsWith('.edu.vn') &&
      !cleanEmail.endsWith('.edu')
    ) {
      setErrMsg(
        'Vui lòng nhập email trường học có đuôi .edu hoặc .edu.vn (ví dụ: @sis.hust.edu.vn, @hust.edu.vn).',
      )
      return
    }
    setLoading(true)
    setErrMsg(null)
    try {
      const { user, accessToken } = await api.oauthDemoLogin({
        provider: activeProvider,
        email: cleanEmail,
        fullName: fullName.trim() || undefined,
      })
      setAuth(user, accessToken)
      setActiveProvider(null)
      toast.success(
        activeProvider === 'MICROSOFT_HUST'
          ? 'Xác thực Office 365 (.edu) thành công!'
          : `Đăng nhập ${activeProvider === 'GOOGLE' ? 'Google (Gmail)' : 'Facebook'} thành công!`,
        user.studentOrg
          ? `${user.studentOrg} · Đã mở khóa 15 lượt chấm AI/tháng`
          : `Chào mừng ${user.fullName} đến với IELTS HUST AI!`,
      )
      navigate(homePathForRole(user.role), { replace: true })
    } catch (err) {
      setErrMsg(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const meta = activeProvider ? PROVIDER_META[activeProvider] : null

  return (
    <div className="space-y-3">
      {/* Primary HUST Office 365 .edu SSO button with luxury luminous glass & shimmer */}
      <button
        type="button"
        onClick={() => handleClickProvider('MICROSOFT_HUST')}
        className="btn-shimmer group relative flex w-full items-center justify-between gap-3 rounded-2xl border border-blue-500/35 bg-gradient-to-r from-blue-50 via-indigo-50/75 to-teal-50/90 px-3.5 py-3 text-left shadow-[0_8px_24px_-12px_rgba(37,99,235,0.48)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500 hover:shadow-[0_14px_30px_-10px_rgba(37,99,235,0.58)] active:scale-[0.985] dark:from-blue-950/65 dark:via-indigo-950/55 dark:to-teal-950/50"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-md ring-1 ring-blue-200/80 transition-transform duration-200 group-hover:rotate-3 group-hover:scale-105 dark:bg-slate-900 dark:ring-blue-500/30">
            <MicrosoftIcon className="size-4" />
          </span>
          <div>
            <span className="block text-xs font-extrabold text-foreground">
              {mode === 'register' ? 'Đăng ký' : 'Đăng nhập'} bằng Office 365 · ĐHBK Hà Nội
            </span>
            <span className="block text-[11px] text-muted-foreground">
              Email sinh viên <code className="font-mono font-semibold text-primary">@sis.hust.edu.vn</code> · đuôi <strong>.edu</strong>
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

      {/* Google (Gmail) + Facebook */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => handleClickProvider('GOOGLE')}
          className="group flex h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-surface/95 px-3 text-xs font-bold text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:bg-blue-50/50 hover:shadow-[0_10px_22px_-12px_rgba(66,133,244,0.55)] active:scale-[0.98] dark:hover:bg-blue-950/35"
        >
          <GoogleIcon className="size-4 transition-transform duration-200 group-hover:scale-110" />
          <span>Google (Gmail)</span>
        </button>
        <button
          type="button"
          onClick={() => handleClickProvider('FACEBOOK')}
          className="group flex h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-surface/95 px-3 text-xs font-bold text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1877F2]/60 hover:bg-[#1877F2]/10 hover:shadow-[0_10px_22px_-12px_rgba(24,119,242,0.55)] active:scale-[0.98]"
        >
          <FacebookIcon className="size-4 transition-transform duration-200 group-hover:scale-110" />
          <span>Facebook</span>
        </button>
      </div>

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

      {/* Interactive Provider SSO Modal */}
      <Dialog open={Boolean(activeProvider)} onOpenChange={(o) => !o && setActiveProvider(null)}>
        <DialogContent>
          {meta && activeProvider && (
            <>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl border bg-surface shadow-xs">
                  {activeProvider === 'MICROSOFT_HUST' ? (
                    <MicrosoftIcon className="size-5" />
                  ) : activeProvider === 'GOOGLE' ? (
                    <GoogleIcon className="size-5" />
                  ) : (
                    <FacebookIcon className="size-5" />
                  )}
                </div>
                <div>
                  <DialogTitle className="text-base font-extrabold">{meta.title}</DialogTitle>
                  <p className="text-xs text-muted-foreground">OAuth 2.0 / OpenID Connect SSO</p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{meta.subtitle}</p>

              {/* Quick sample accounts */}
              <div className="mt-3 space-y-1.5">
                <p className="text-[11px] font-bold text-muted-foreground">
                  Chọn nhanh tài khoản mẫu để trải nghiệm:
                </p>
                <div className="grid gap-2">
                  {meta.quickSamples.map((s) => (
                    <button
                      key={s.email}
                      type="button"
                      onClick={() => {
                        setEmail(s.email)
                        setFullName(s.name)
                        setErrMsg(null)
                      }}
                      className="flex items-center justify-between rounded-xl border border-dashed px-3 py-2 text-left text-xs transition-colors hover:border-primary hover:bg-primary-soft/40"
                    >
                      <div>
                        <p className="font-bold text-foreground">{s.name}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">{s.email}</p>
                      </div>
                      {s.tag && <Badge tone="lavender">{s.tag}</Badge>}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleDemoSubmit} className="mt-4 space-y-3">
                <Field label={meta.emailLabel} htmlFor="oauth-email">
                  <Input
                    id="oauth-email"
                    type="email"
                    required
                    placeholder={meta.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Field>
                <Field label="Họ và tên hiển thị" htmlFor="oauth-fullname">
                  <Input
                    id="oauth-fullname"
                    placeholder="Nguyễn Quang Vinh"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </Field>

                <div className="flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-[11px] leading-relaxed text-muted-foreground">
                  {activeProvider === 'MICROSOFT_HUST' ? (
                    <GraduationCap className="mt-0.5 size-4 shrink-0 text-primary" />
                  ) : (
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
                  )}
                  <span>{meta.hint}</span>
                </div>

                {errMsg && (
                  <p className="rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                    {errMsg}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveProvider(null)}
                  >
                    Hủy
                  </Button>
                  <Button type="submit" loading={loading}>
                    Xác thực &amp; Đăng nhập
                  </Button>
                </div>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
