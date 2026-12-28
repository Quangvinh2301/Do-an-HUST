import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import { homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'
import { AuthShell } from './AuthShell'
import { SocialAuthSection } from './SocialAuthSection'

const schema = z.object({
  account: z.string().trim().min(1, 'Vui lòng nhập email'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})
type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [showPwd, setShowPwd] = useState(false)
  const [verifyEmailAddr, setVerifyEmailAddr] = useState<string | null>(null)
  const [otpCode, setOtpCode] = useState('')
  const [otpLoading, setOtpLoading] = useState(false)
  const [otpErr, setOtpErr] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const login = useMutation({
    mutationFn: api.login,
    onSuccess: ({ user, accessToken }) => {
      setAuth(user, accessToken)
      const roleHome = homePathForRole(user.role)
      const allowFrom =
        from &&
        from !== '/' &&
        (user.role === 'ADMIN'
          ? from.startsWith('/admin')
          : user.role === 'TEACHER'
            ? from.startsWith('/teacher')
            : !from.startsWith('/admin') && !from.startsWith('/teacher'))
      navigate(allowFrom ? from : roleHome, { replace: true })
    },
    onError: (err) => {
      const msg = errorMessage(err)
      if (msg.includes('chưa xác thực email') || msg.includes('EMAIL_NOT_VERIFIED')) {
        setVerifyEmailAddr(getValues('account').trim().toLowerCase())
        setOtpCode('')
        setOtpErr(null)
      }
    },
  })

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!verifyEmailAddr || !otpCode.trim()) return
    setOtpLoading(true)
    setOtpErr(null)
    try {
      const { user, accessToken } = await api.verifyEmail({
        email: verifyEmailAddr,
        otpCode: otpCode.trim(),
      })
      setAuth(user, accessToken)
      toast.success('Xác thực email thành công!', `Chào mừng ${user.fullName} quay trở lại!`)
      navigate(homePathForRole(user.role), { replace: true })
    } catch (err) {
      setOtpErr(errorMessage(err))
    } finally {
      setOtpLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (!verifyEmailAddr) return
    setOtpLoading(true)
    setOtpErr(null)
    try {
      await api.resendVerification(verifyEmailAddr)
      toast.success('Đã gửi lại mã OTP', `Vui lòng kiểm tra hộp thư ${verifyEmailAddr}.`)
    } catch (err) {
      setOtpErr(errorMessage(err))
    } finally {
      setOtpLoading(false)
    }
  }

  return (
    <AuthShell
      title="Đăng nhập"
      subtitle="Đăng nhập bằng Office 365 Sinh viên (.edu), Google, Facebook hoặc email đã xác thực."
    >
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Về trang chủ
        </Link>
      </div>

      {verifyEmailAddr ? (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="rounded-2xl border border-primary/25 bg-primary-soft/60 p-4 text-xs leading-relaxed text-foreground">
            <div className="flex items-center gap-2 font-bold text-primary">
              <ShieldCheck className="size-4" /> Xác thực email tài khoản
            </div>
            <p className="mt-1 text-muted-foreground">
              Tài khoản <strong className="text-foreground">{verifyEmailAddr}</strong> chưa được kích hoạt.
              Nhập mã OTP 6 chữ số đã gửi về hộp thư của bạn (kiểm tra thêm mục Spam/Thư rác).
            </p>
          </div>
          <Field label="Mã xác thực OTP (6 chữ số)" htmlFor="login-verify-otp">
            <Input
              id="login-verify-otp"
              required
              maxLength={6}
              inputMode="numeric"
              placeholder="Nhập mã 6 chữ số"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
            />
          </Field>
          {otpErr && (
            <p className="rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger">{otpErr}</p>
          )}
          <Button type="submit" className="w-full" loading={otpLoading}>
            Xác thực &amp; Đăng nhập
          </Button>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={otpLoading}
              className="font-semibold text-primary hover:underline disabled:opacity-50"
            >
              Gửi lại mã OTP
            </button>
            <button
              type="button"
              onClick={() => setVerifyEmailAddr(null)}
              className="font-semibold text-muted-foreground hover:text-foreground"
            >
              Quay lại đăng nhập
            </button>
          </div>
        </form>
      ) : (
        <>
          <SocialAuthSection mode="login" />

          <form onSubmit={handleSubmit((v) => login.mutate(v))} className="mt-3.5 space-y-3" noValidate>
            <Field label="Email" htmlFor="account" error={errors.account?.message}>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="account"
                  className="pl-9"
                  placeholder="email@example.com"
                  autoComplete="username"
                  {...register('account')}
                />
              </div>
            </Field>
            <Field label="Mật khẩu" htmlFor="password" error={errors.password?.message}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  className="pl-9 pr-10"
                  placeholder="••••••"
                  autoComplete="current-password"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>

            <div className="flex items-center justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>

            {login.error && (
              <p className="rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                {errorMessage(login.error)}
              </p>
            )}

            <Button type="submit" className="w-full" loading={login.isPending}>
              Đăng nhập
            </Button>
          </form>
        </>
      )}

      <p className="mt-4 text-center text-xs text-muted-foreground sm:text-sm">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Đăng ký học viên
        </Link>
      </p>
    </AuthShell>
  )
}
