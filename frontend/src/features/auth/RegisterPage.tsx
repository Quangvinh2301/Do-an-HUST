import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import { homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'
import { AuthShell } from './AuthShell'
import { SocialAuthSection } from './SocialAuthSection'

const schema = z
  .object({
    fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự'),
    email: z.string().trim().email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp',
  })

type FormValues = z.infer<typeof schema>

export function RegisterPage() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [otpCode, setOtpCode] = useState('')
  const [otpLoading, setOtpLoading] = useState(false)
  const [otpErr, setOtpErr] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const registerMutation = useMutation({
    mutationFn: (v: FormValues) =>
      api.register({
        fullName: v.fullName,
        email: v.email,
        password: v.password,
      }),
    onSuccess: ({ user, accessToken }) => {
      if (accessToken) {
        setAuth(user, accessToken)
        toast.success('Đăng ký thành công', 'Chào mừng bạn đến với IELTS HUST!')
        navigate(homePathForRole(user.role), { replace: true })
        return
      }
      setPendingEmail(user.email)
      setOtpCode('')
      setOtpErr(null)
      toast.success(
        'Đã gửi mã xác thực email!',
        `Vui lòng kiểm tra hộp thư ${user.email} để lấy mã OTP 6 chữ số.`,
      )
    },
  })

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pendingEmail || !otpCode.trim()) return
    setOtpLoading(true)
    setOtpErr(null)
    try {
      const { user, accessToken } = await api.verifyEmail({
        email: pendingEmail,
        otpCode: otpCode.trim(),
      })
      setAuth(user, accessToken)
      toast.success('Xác thực tài khoản thành công!', `Chào mừng ${user.fullName} đến với IELTS HUST AI!`)
      navigate(homePathForRole(user.role), { replace: true })
    } catch (err) {
      setOtpErr(errorMessage(err))
    } finally {
      setOtpLoading(false)
    }
  }

  const handleResend = async () => {
    if (!pendingEmail) return
    setOtpLoading(true)
    setOtpErr(null)
    try {
      await api.resendVerification(pendingEmail)
      toast.success('Đã gửi lại mã OTP', `Kiểm tra lại hộp thư ${pendingEmail} (kể cả mục Spam).`)
    } catch (err) {
      setOtpErr(errorMessage(err))
    } finally {
      setOtpLoading(false)
    }
  }

  return (
    <AuthShell
      title={pendingEmail ? 'Xác thực email' : 'Tạo tài khoản học viên'}
      subtitle={
        pendingEmail
          ? 'Nhập mã xác thực 6 chữ số được gửi tới email của bạn để kích hoạt tài khoản.'
          : 'Đăng ký nhanh bằng Office 365 Sinh viên (.edu), Google, Facebook hoặc xác thực email.'
      }
    >
      <div className="mb-3.5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Về trang chủ
        </Link>
      </div>

      {pendingEmail ? (
        <form onSubmit={handleVerifyEmail} className="space-y-4">
          <div className="rounded-2xl border border-primary/25 bg-primary-soft/60 p-4 text-xs leading-relaxed">
            <div className="flex items-center gap-2 font-bold text-primary">
              <MailCheck className="size-4" /> Đã gửi mã OTP tới {pendingEmail}
            </div>
            <p className="mt-1 text-muted-foreground">
              Mã có hiệu lực trong 15 phút. Nếu chưa thấy trong hộp thư đến, hãy kiểm tra mục Spam / Quảng cáo.
            </p>
          </div>
          <Field label="Mã xác thực 6 chữ số" htmlFor="reg-otp">
            <Input
              id="reg-otp"
              required
              maxLength={6}
              inputMode="numeric"
              placeholder="Ví dụ: 482910"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
            />
          </Field>
          {otpErr && (
            <p className="rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger">{otpErr}</p>
          )}
          <Button type="submit" className="w-full" loading={otpLoading}>
            Xác thực &amp; Kích hoạt tài khoản
          </Button>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleResend}
              disabled={otpLoading}
              className="font-semibold text-primary hover:underline disabled:opacity-50"
            >
              Gửi lại mã OTP
            </button>
            <button
              type="button"
              onClick={() => setPendingEmail(null)}
              className="font-semibold text-muted-foreground hover:text-foreground"
            >
              Đổi email khác
            </button>
          </div>
        </form>
      ) : (
        <>
          <SocialAuthSection mode="register" />

          <form
            onSubmit={handleSubmit((v) => registerMutation.mutate(v))}
            className="mt-4 space-y-3.5"
            noValidate
          >
            <Field label="Họ và tên" htmlFor="fullName" error={errors.fullName?.message}>
              <Input id="fullName" placeholder="Nhập họ và tên của bạn" {...register('fullName')} />
            </Field>
            <Field label="Email" htmlFor="reg-email" error={errors.email?.message}>
              <Input
                id="reg-email"
                type="email"
                placeholder="email@example.com hoặc sinhvien@truong.edu.vn"
                {...register('email')}
              />
            </Field>
            <Field label="Mật khẩu" htmlFor="reg-password" error={errors.password?.message}>
              <Input id="reg-password" type="password" placeholder="Tối thiểu 6 ký tự" {...register('password')} />
            </Field>
            <Field
              label="Xác nhận mật khẩu"
              htmlFor="confirmPassword"
              error={errors.confirmPassword?.message}
            >
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Nhập lại mật khẩu"
                {...register('confirmPassword')}
              />
            </Field>

            {registerMutation.error && (
              <p className="rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                {errorMessage(registerMutation.error)}
              </p>
            )}

            <Button type="submit" className="w-full" loading={registerMutation.isPending}>
              Đăng ký &amp; Nhận mã xác thực email
            </Button>
          </form>
        </>
      )}

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Đăng nhập ngay
        </Link>
      </p>
    </AuthShell>
  )
}
