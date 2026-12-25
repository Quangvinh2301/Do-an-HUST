import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { z } from 'zod'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { api, errorMessage, USE_MOCK } from '@/lib/api'
import { homePathForRole } from '@/lib/utils'
import { DEMO_ACCOUNTS } from '@/mocks/mockDb'
import { useAuthStore } from '@/stores/auth'
import { AuthShell } from './AuthShell'
import { SocialAuthSection } from './SocialAuthSection'

const schema = z.object({
  account: z.string().trim().min(1, 'Vui lòng nhập email hoặc tên đăng nhập'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})
type FormValues = z.infer<typeof schema>

const SHOW_DEMO_ACCOUNTS = import.meta.env.VITE_SHOW_DEMO_ACCOUNTS !== 'false'

const QUICK_ACCOUNTS = USE_MOCK
  ? [
      { label: 'Học viên', email: DEMO_ACCOUNTS.STUDENT.email, password: DEMO_ACCOUNTS.STUDENT.password },
      { label: 'Giảng viên', email: DEMO_ACCOUNTS.TEACHER.email, password: DEMO_ACCOUNTS.TEACHER.password },
      { label: 'Quản trị', email: DEMO_ACCOUNTS.ADMIN.email, password: DEMO_ACCOUNTS.ADMIN.password },
    ]
  : [
      { label: 'Học viên', email: 'student@ielts.local', password: 'password' },
      { label: 'Giảng viên', email: 'teacher@ielts.local', password: 'password' },
      { label: 'Quản trị', email: 'admin@ielts.local', password: 'password' },
    ]

export function LoginPage() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [showPwd, setShowPwd] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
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
  })

  return (
    <AuthShell
      title="Đăng nhập"
      subtitle="Đăng nhập nhanh bằng Office 365 Bách khoa (.edu), Google, Facebook hoặc email."
    >
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Về trang chủ
        </Link>
        {SHOW_DEMO_ACCOUNTS && (
          <Badge tone="primary">{USE_MOCK ? 'MOCK DEMO' : 'API LIVE'}</Badge>
        )}
      </div>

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

      {SHOW_DEMO_ACCOUNTS && (
        <div className="mt-4 space-y-2 border-t border-border/70 pt-3.5">
          <p className="text-[11px] font-semibold text-muted-foreground">
            Tài khoản demo (1 chạm điền nhanh):
          </p>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_ACCOUNTS.map((item, idx) => {
              const dot =
                idx === 0
                  ? 'bg-blue-500'
                  : idx === 1
                    ? 'bg-teal-500'
                    : 'bg-indigo-500'
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setValue('account', item.email)
                    setValue('password', item.password)
                  }}
                  className="group rounded-xl border border-border/80 bg-muted/35 px-2.5 py-2 text-left text-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary-soft/55 hover:shadow-sm"
                >
                  <span className="flex items-center gap-1.5 font-bold text-foreground group-hover:text-primary">
                    <span className={`size-1.5 rounded-full ${dot}`} />
                    {item.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                    {item.email}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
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
